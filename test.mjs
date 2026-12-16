import test from "node:test";
import assert from "node:assert/strict";
import { Game, valid } from "./game.ts";
import { skills, combo, limit, breakAfter } from "./balance.ts";
import { simulate } from "./simulate.mjs";
function start() {
  const g = new Game();
  g.start();
  return g;
}
test("tutorial uses taps and grants a permanent upgrade", () => {
  const g = new Game();
  g.start(true);
  const e = g.r.enemies[0];
  g.tap(e, true);
  assert.equal(e.h, 3);
  g.tap(e);
  g.tap(e);
  assert.equal(e.h, 1);
  g.tap(e);
  assert.equal(g.s.bytes, 1);
  assert.equal(g.r.phase, "buy");
  assert.ok(g.buy(0));
  assert.equal(g.r.phase, "fight");
  assert.equal(g.s.bytes, 0);
  g.hurt(125);
  assert.equal(g.r.phase, "failed");
  g.start();
  assert.equal(g.r.h, 100);
  assert.equal(g.r.p, 0);
  assert.equal(g.l(0), 1);
  assert.equal(g.s.stats.lost, 1);
  assert.equal(g.s.dex[0].kills, 1);
});
test("prerequisites, ranks and population toggles", () => {
  const g = start();
  g.s.bytes = 1e10;
  assert.equal(g.buy(20), false);
  for (const [i, s] of skills.entries()) {
    for (let j = 0; j < s[2]; j++) assert.ok(g.buy(i), s[0]);
    assert.ok(!g.buy(i));
  }
  g.s.off[46] = true;
  assert.equal(g.l(46), 0);
  g.tick(0.02);
  g.r.spawn = 0;
  g.tick(0.02);
  assert.ok(g.r.enemies.length);
  g.tap(g.r.enemies[0], true);
  assert.ok(g.s.stats.kills);
  assert.ok(g.r.zones.length);
  assert.ok(g.queue.length);
  assert.ok(valid(JSON.parse(JSON.stringify(g.s))));
});
test("save roundtrip and corruption", () => {
  const g = start();
  g.add(12, 4);
  g.tick(0.1);
  const copy = JSON.parse(JSON.stringify(g.s));
  assert.ok(valid(copy));
  assert.deepEqual(copy, g.s);
  assert.ok(!valid({ ...copy, version: 2 }));
  assert.ok(!valid({ ...copy, levels: [] }));
  copy.r.enemies[0].h = "bad";
  assert.ok(!valid(copy));
});
test("clear before break, retain combo and defer resumption", () => {
  const g = start();
  g.r.active = breakAfter;
  g.r.spawn = 0;
  const e = g.add(0);
  g.tick(0.016);
  assert.equal(g.r.enemies.length, 1);
  g.hit(e, 99, "tap");
  g.tick(0.01);
  assert.equal(g.r.wait, 30);
  const p = g.r.p;
  g.hurt(100);
  g.tick(30, true);
  assert.equal(g.r.h, 100);
  assert.equal(g.r.combo, 1);
  assert.equal(g.r.p, p);
  assert.equal(g.r.phase, "break");
  assert.equal(g.r.wait, 0);
  g.tick(0.01);
  assert.equal(g.r.phase, "fight");
});
test("boss gates, Fast Forward and final consent", () => {
  const g = start();
  g.r.p = 9.999;
  g.s.stats.best = 80;
  g.s.levels[47] = 5;
  g.hit(g.add(0), 100, "tap");
  g.tick(0.01);
  assert.equal(g.r.p, 10);
  assert.equal(g.r.enemies[0].boss, 1);
  g.hit(g.add(0), 100, "tap");
  assert.equal(g.r.p, 10);
  g.start();
  g.r.p = 99;
  g.r.gate = 99;
  g.tick(0.01);
  assert.equal(g.r.enemies[0].boss, 2);
  g.hit(g.r.enemies[0], 1e10, "tap");
  g.tick(0.01);
  assert.equal(g.r.phase, "bear");
  const bear = g.r.enemies[0];
  g.tap(bear);
  assert.equal(g.r.p, 99);
  g.tick(4);
  g.tap(bear);
  assert.equal(g.r.phase, "end");
  assert.equal(g.r.p, 100);
});
test("spawn cap and chain budget", () => {
  const g = start();
  g.s.levels[6] = 4;
  g.s.levels[8] = 3;
  for (let i = 0; i < limit; i++) Object.assign(g.add(0), { x: 30, y: 0 });
  g.r.spawn = 0;
  g.tick(0.01);
  assert.equal(g.r.enemies.length, limit);
  g.hit(g.r.enemies[0], 100, "tap");
  g.tick(0.016);
  assert.ok(g.queue.length <= 128);
  assert.equal(g.s.stats.kills, limit);
});
test("combo and modeled pacing", () => {
  assert.deepEqual(
    [0, 10, 50, 100, 250, 500, 1000].map(combo),
    [1, 1.2, 1.5, 2, 3, 4, 5],
  );
  const { seconds, finalBearHits } = simulate();
  assert.ok(seconds >= 6 * 3600 && seconds <= 10 * 3600);
  assert.ok(finalBearHits < 100);
});
test("stragglers cannot skip Bubby after the last boss", () => {
  const g = start();
  g.r.p = 99;
  g.r.gate = 99;
  const e = g.add(0);
  g.tick(0.01);
  g.hit(g.r.enemies[1], 1e12, "tap");
  g.hit(e, 1e12, "tap");
  g.tick(0.01);
  assert.equal(g.r.p, 99);
  assert.equal(g.r.phase, "bear");
});
