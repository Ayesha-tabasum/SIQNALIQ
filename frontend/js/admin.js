import { api } from "./api.js";
import { el } from "./dom.js";

let chart;

function table(selector, rows) {
  const node = el("table");
  for (const values of rows.length ? [Object.keys(rows[0]), ...rows.map(Object.values)] : []) {
    const tr = el("tr");
    tr.append(...values.map((v) => el("td", v ?? "")));
    node.append(tr);
  }
  document.querySelector(selector).replaceChildren(rows.length ? node : el("p", "Nothing yet."));
}

export async function openAdmin(spots) {
  const data = await api("/admin");
  document.querySelector("#weak").textContent = spots.filter((s) => s.status === "Weak").map((s) => s.name).join(", ") || "None";
  table("#reports", data.reports);
  table("#recent", data.recent);
  chart?.destroy();
  if (window.Chart) chart = new Chart(document.querySelector("#trend"), { type: "line",
    data: { labels: data.trends.map((t) => t.day), datasets: [{ label: "Mbps", data: data.trends.map((t) => t.download), borderColor: "#1677b8" }] } });
}
