import { el } from "./dom.js";

const COLORS = { Good: "#188a4b", Moderate: "#d99a00", Weak: "#c73535", "No data": "#777" };
let map, layer, pin, fitted = false;

function ensureMap() {
  if (map || !window.L) return;
  map = L.map("map", { scrollWheelZoom: false }).setView([30.4, 69.3], 5);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(map);
  layer = L.layerGroup().addTo(map);
  map.on("click", (e) => placePin(e.latlng.lat, e.latlng.lng));
  map.on("focus", () => map.scrollWheelZoom.enable());
  map.on("blur", () => map.scrollWheelZoom.disable());
}

export function placePin(lat, lng, zoom) {
  ensureMap();
  if (!map) return;
  if (pin) pin.setLatLng([lat, lng]);
  else pin = L.marker([lat, lng], { draggable: true, icon: L.divIcon({ className: "pin", iconSize: [26, 26] }) }).addTo(map);
  if (zoom) map.setView([lat, lng], zoom);
}

export function getPin() {
  if (!pin) return null;
  const { lat, lng } = pin.getLatLng().wrap();
  return { lat, lng };
}

export function clearPin() { pin?.remove(); pin = null; }

export function drawMap(spots) {
  ensureMap();
  if (!map) return;
  layer.clearLayers();
  if (spots.length && !fitted) {
    map.fitBounds(spots.map((s) => [s.lat, s.lng]), { padding: [40, 40], maxZoom: 16 });
    fitted = true;
  }
  for (const s of spots) {
    L.circleMarker([s.lat, s.lng], { radius: 14, color: COLORS[s.status], fillOpacity: 0.7, bubblingMouseEvents: false })
      .bindPopup(el("div", `${s.name}: ${s.status}, score ${s.score ?? "none"}`)).addTo(layer);
  }
}
