import { el } from "./dom.js";

export function describe(s) {
  if (s.score === null) return "No measurements yet";
  return `${s.status}, score ${s.score}. ↓ ${s.download} Mbps, ↑ ${s.upload} Mbps, ping ${s.ping} ms`;
}

function action(label, handler) {
  const button = el("button", label, "small");
  button.type = "button";
  button.onclick = handler;
  return button;
}

export function renderDashboard(spots, actions) {
  const best = spots.filter((s) => s.score !== null).sort((a, b) => b.score - a.score)[0];
  document.querySelector("#best-label").textContent =
    best && best.status !== "Good" ? "Strongest spot so far (none is Good yet)" : "Best spot right now";
  document.querySelector("#best-name").textContent = best?.name ?? "No data yet";
  document.querySelector("#best-detail").textContent = best ? describe(best) : "";
  document.querySelector("#cards").replaceChildren(...spots.map((s) => {
    const card = el("div", "", s.status);
    const meta = s.score === null ? "" : `Real data, reliability ${s.reliability}, ${s.count} readings, last ${new Date(s.latest).toLocaleString()}`;
    card.append(el("h3", s.name), el("p", describe(s)), el("small", meta));
    if (s.can_edit) {
      const row = el("div", "", "card-actions");
      row.append(action("Rename", () => actions.rename(s)), action("Move to pin", () => actions.move(s)), action("Delete", () => actions.remove(s)));
      card.append(row);
    }
    return card;
  }));
}
