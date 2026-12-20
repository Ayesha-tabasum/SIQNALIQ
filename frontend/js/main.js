import { api } from "./api.js";
import { el } from "./dom.js";
import { runSpeedTest } from "./speedtest.js";
import { currentPosition, nearest, searchPlaces } from "./location.js";
import { clearPin, drawMap, getPin, placePin } from "./map.js";
import { renderDashboard } from "./dashboard.js";
import { renderComparison } from "./compare.js";
import { openAdmin } from "./admin.js";

const $ = (s) => document.querySelector(s);
let spots = [], me;
const say = (text) => document.querySelectorAll(".status").forEach((n) => (n.textContent = text));

async function refresh() {
  spots = await api("/locations");
  ["#location", "#first", "#second"].forEach((id, i) => {
    const select = $(id), old = select.value;
    select.replaceChildren(...spots.map((s) => new Option(s.name, s.id)));
    select.value = spots.some((s) => String(s.id) === old) ? old : spots[i === 2 ? 1 : 0]?.id;
  });
  renderDashboard(spots, actions);
  renderComparison(spots);
  drawMap(spots);
  if (me.role === "admin") await openAdmin(spots);
}

function showMetrics(m) {
  const items = [["Download Mbps", m.download], ["Upload Mbps", m.upload], ["Ping ms", m.ping], ["Jitter ms", m.jitter], ["Failed requests %", m.packet_loss]];
  $("#metrics").replaceChildren(...items.map(([label, value]) => {
    const box = el("div", label);
    box.prepend(el("b", value ?? "-"));
    return box;
  }));
}

async function guard(task) {
  try { await task(); } catch (error) { say(error.message); }
}

const actions = {
  rename: (s) => guard(async () => {
    const name = prompt("New name", s.name);
    if (!name) return;
    await api(`/locations/${s.id}`, { name, lat: s.lat, lng: s.lng }, "PUT");
    await refresh();
  }),
  move: (s) => guard(async () => {
    const pin = getPin();
    if (!pin) throw new Error("Click the map to place the pin first, then press Move to pin.");
    await api(`/locations/${s.id}`, { name: s.name, ...pin }, "PUT");
    clearPin();
    await refresh();
    say(`${s.name} moved to the pin.`);
  }),
  remove: (s) => guard(async () => {
    if (!confirm(`Delete ${s.name} and all its readings?`)) return;
    await api(`/locations/${s.id}`, null, "DELETE");
    await refresh();
  }),
};

async function addSpot(name, lat, lng) {
  const { id } = await api("/locations", { name, lat, lng });
  await refresh();
  $("#location").value = id;
  $("#results").replaceChildren();
  clearPin();
  say(`${name} added. Stand there and start a test to score it.`);
}

$("#run").onclick = () => guard(async () => {
  if (!spots.length) throw new Error("Add a spot first: search a place or use your GPS.");
  $("#run").disabled = true;
  try {
    const result = await runSpeedTest(say);
    showMetrics(result);
    const selectedId = $("#location").value;
    if (!selectedId || !Number.isFinite(Number(selectedId)) || Number(selectedId) <= 0) {
      throw new Error("Select a valid saved spot before starting the test.");
    }
    await api("/measurements", { location_id: Number(selectedId), ...result });
    await refresh();
    say("Test saved. The map and recommendation are updated.");
  } finally { $("#run").disabled = false; }
});

$("#locate").onclick = () => guard(async () => {
  if (!spots.length) throw new Error("Add a spot first.");
  const position = await currentPosition();
  const accuracy = Number(position.accuracy);
  if (!Number.isFinite(accuracy) || accuracy > 1000) {
    throw new Error(
      `GPS accuracy is too low (±${Math.round(accuracy || 0)} m). Your nearest recorded spot cannot be confirmed. ` +
      "Try again outdoors, enable precise location, or select/search a spot manually."
    );
  }

  const ranked = nearest(spots, position);
  const here = ranked[0];
  if (!here) throw new Error("No saved spots have valid coordinates.");
  if (here.km > 3) {
    throw new Error(
      `The nearest saved spot is ${here.km.toFixed(1)} km away. It is too far to assume you are there. ` +
      "Select a spot manually or add your current location as a new spot."
    );
  }

  $("#location").value = String(here.id);
  const better = ranked.find((spot) =>
    spot.km <= 3 && spot.score !== null && here.score !== null &&
    spot.score >= here.score + 5
  );
  say(
    `Nearest saved spot: ${here.name}, ${(here.km * 1000).toFixed(0)} m away. GPS accuracy: ±${Math.round(accuracy)} m. ` +
    (better
      ? `Better-scoring spot nearby: ${better.name}, ${(better.km * 1000).toFixed(0)} m away (score ${better.score} vs ${here.score}).`
      : "No better-scoring spot recorded within 3 km.")
  );
});

$("#search-form").onsubmit = (e) => { e.preventDefault(); guard(async () => {
  const places = await searchPlaces(e.target.elements.q.value);
  $("#results").replaceChildren(...(places.length ? places.map((p) => {
    const button = el("button", p.full);
    button.type = "button";
    button.onclick = () => {
      placePin(p.lat, p.lng, 16);
      $("#add-form").elements.name.value = p.name;
      say(`Pin placed at "${p.full}". Check it is the right place, then press Add spot at pin.`);
    };
    return button;
  }) : [el("p", "No places found.")]));
}); };

$("#add-form").onsubmit = (e) => { e.preventDefault(); guard(async () => {
  const pin = getPin();
  if (!pin) throw new Error("Place the pin first: click the map, search a place or use your GPS.");
  await addSpot(e.target.elements.name.value, pin.lat, pin.lng);
  e.target.reset();
}); };

$("#report-form").onsubmit = (e) => { e.preventDefault(); guard(async () => {
  if (!spots.length) throw new Error("Add a spot first.");
  const data = Object.fromEntries(new FormData(e.target));
  const selectedId = $("#location").value;
  if (!selectedId || !Number.isFinite(Number(selectedId)) || Number(selectedId) <= 0) {
    throw new Error("Select a valid saved spot before sending a report.");
  }
  await api("/reports", { location_id: Number(selectedId), rating: Number(data.rating), comment: data.comment });
  e.target.reset();
  say("Report sent.");
}); };

$("#gps").onclick = () => guard(async () => {
  const position = await currentPosition();
  placePin(position.lat, position.lng, 17);
  say("Pin placed at your GPS location. If it looks wrong, drag it to the right place.");
});

$("#coords-form").onsubmit = (e) => { e.preventDefault(); guard(async () => {
  const [lat, lng] = e.target.elements.coords.value.split(/[,\s]+/).filter(Boolean).map(Number);
  if (![lat, lng].every(Number.isFinite) || Math.abs(lat) > 90 || Math.abs(lng) > 180) throw new Error("Write coordinates like 30.5301, 72.6923.");
  placePin(lat, lng, 17);
  say("Pin placed. Drag it if needed, then write the spot name and press Add spot at pin.");
}); };

$("#logout").onclick = async () => { await api("/auth/logout", {}); location.href = "/login.html"; };
$("#first").onchange = $("#second").onchange = () => renderComparison(spots);

guard(async () => {
  me = await api("/auth/me");
  $("#user").textContent = me.name;
  if (me.role === "admin") document.querySelectorAll(".admin-only").forEach((n) => (n.hidden = false));
  showMetrics({});
  await refresh();
});
