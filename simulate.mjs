import { quota, spawnInterval, power, difficulty, hp } from "./balance.ts";
// Successful run model. Assume a player keeps increasing density as damage
// and reach grow. Throughput models kills per second including chain blasts.
export function simulate() {
  const rows = [];
  let seconds = 0,
    total = 0;
  for (let p = 0; p < 99; p++) {
    const stage = Math.floor(p / 10);
    const pop = [0, 1, 2, 3, 4, 4, 4, 4, 4, 4][stage];
    const density = +(p >= 55) + +(p >= 70);
    const group =
      1 +
      Math.floor(p / 20) +
      +(p >= 12) +
      +(p >= 20) +
      (p >= 25 ? 0.65 : 0) +
      (p >= 4 ? 2 / Math.min(15, 1 + Math.floor(p / 4)) : 0);
    const rate = group / spawnInterval(p, pop, density);
    const throughput = [1, 2, 4, 6, 9, 14, 22, 32, 46, 62][stage];
    const kills = quota(p + 0.5);
    seconds += kills / Math.min(rate, throughput);
    total += kills;
    if (p % 10 === 9 || p === 98)
      rows.push({
        percent: p + 1,
        minutes: Math.round(seconds / 60),
        kills: total,
      });
  }
  return {
    seconds,
    total,
    rows,
    finalBearHits: Math.ceil((hp[4] * difficulty(99) * 14) / (power(24) * 3)),
  };
}
if (process.argv[1].endsWith("simulate.mjs")) console.table(simulate().rows);
