import { el } from "./dom.js";
import { describe } from "./dashboard.js";

function verdictFor(a, b) {
  if (a.id === b.id) return "Pick two different spots.";
  if (a.score === null || b.score === null) return "Both spots need measurements before they can be compared.";
  const gap = Math.abs(a.score - b.score);
  const winner = a.score >= b.score ? a : b;
  let verdict = gap < 5 ? `These two are about the same (${gap.toFixed(1)} points apart).` : `Choose ${winner.name}. It scores ${gap.toFixed(1)} points higher.`;
  if (a.reliability === "Low" || b.reliability === "Low") verdict += " Readings are few, so run more tests for a firm answer.";
  return verdict;
}

export function renderComparison(spots) {
  const [a, b] = ["#first", "#second"].map((id) => spots.find((s) => s.id === +document.querySelector(id).value));
  if (!a || !b) return;
  document.querySelector("#comparison").replaceChildren(
    el("p", `${a.name}: ${describe(a)}`), el("p", `${b.name}: ${describe(b)}`), el("h3", verdictFor(a, b)));
}
