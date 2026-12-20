// Metric: [weight, worst value, best value]
const RULES = {
  download: [35, 0, 50],
  upload: [20, 0, 20],
  ping: [25, 200, 20],
  jitter: [10, 50, 2],
  packet_loss: [10, 10, 0]
};
const DAY = 86400000;

function scoreOne(row) {
  let total = 0;
  let usedWeight = 0;

  for (const [key, [weight, worst, best]] of Object.entries(RULES)) {
    const value = Number(row[key]);
    if (row[key] == null || !Number.isFinite(value) || value < 0) continue;

    const score = Math.min(1, Math.max(0, (value - worst) / (best - worst)));
    total += weight * score;
    usedWeight += weight;
  }

  return usedWeight ? (100 * total) / usedWeight : null;
}

function summarize(rows) {
  const validRows = rows.filter((row) =>
    Number.isFinite(new Date(row.created_at).getTime()) &&
    Object.keys(RULES).some((key) =>
      row[key] != null && Number.isFinite(Number(row[key])) && Number(row[key]) >= 0
    )
  );

  if (!validRows.length) {
    return { score: null, status: "No data", count: 0, reliability: "None", demo: false };
  }

  const ages = validRows.map((row) =>
    Math.max(0, (Date.now() - new Date(row.created_at).getTime()) / DAY)
  );
  const weights = ages.map((age) => 0.5 ** (age / 7));

  const average = (values) => {
    let total = 0;
    let totalWeight = 0;
    values.forEach((value, index) => {
      const number = Number(value);
      if (value == null || !Number.isFinite(number) || number < 0) return;
      total += number * weights[index];
      totalWeight += weights[index];
    });
    return totalWeight ? +(total / totalWeight).toFixed(1) : null;
  };

  const score = average(validRows.map(scoreOne));
  const fresh = ages.filter((age) => age <= 7).length;

  return {
    score,
    status: score === null ? "No data" : score >= 70 ? "Good" : score >= 40 ? "Moderate" : "Weak",
    count: validRows.length,
    demo: false,
    latest: validRows.map((row) => row.created_at).sort().pop(),
    reliability: fresh >= 5 ? "High" : fresh >= 2 ? "Medium" : "Low",
    download: average(validRows.map((row) => row.download)),
    upload: average(validRows.map((row) => row.upload)),
    ping: average(validRows.map((row) => row.ping)),
    jitter: average(validRows.map((row) => row.jitter)),
    packet_loss: average(validRows.map((row) => row.packet_loss))
  };
}

module.exports = { summarize };
