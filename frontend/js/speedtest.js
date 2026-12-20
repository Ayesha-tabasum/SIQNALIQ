const SERVER = "https://speed.cloudflare.com";

async function timed(url, options) {
  const start = performance.now();
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(30000), ...options });
  if (!response.ok) throw new Error("Speed test server refused the request.");
  const data = await response.arrayBuffer();
  return { ms: performance.now() - start, bytes: data.byteLength };
}

export async function runSpeedTest(onStep) {
  onStep("Checking ping");
  const times = [];
  for (let i = 0; i < 10; i++) {
    try { times.push((await timed(`${SERVER}/__down?bytes=0&r=${i}`)).ms); } catch { /* counted as lost */ }
  }
  if (times.length < 3) throw new Error("Could not reach the speed test server. Check your internet.");
  const ping = times.reduce((a, b) => a + b) / times.length;
  const jitter = times.slice(1).reduce((sum, t, i) => sum + Math.abs(t - times[i]), 0) / (times.length - 1);
  onStep("Testing download");
  const down = await timed(`${SERVER}/__down?bytes=10000000`);
  onStep("Testing upload");
  const size = 2000000;
  const up = await timed(`${SERVER}/__up`, { method: "POST", body: "0".repeat(size) });
  const mbps = (bytes, ms) => +((bytes * 8) / ms / 1000).toFixed(2);
  return { download: mbps(down.bytes, down.ms), upload: mbps(size, up.ms), ping: +ping.toFixed(1),
    jitter: +jitter.toFixed(1), packet_loss: (10 - times.length) * 10 };
}
