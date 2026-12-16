import * as b from "./balance.ts";
const rand = Math.random,
  pick = (n: number) => Math.floor(rand() * n);
export type Point = { x: number; y: number };
export const dist = (a: Point, c: Point) => Math.hypot(a.x - c.x, a.y - c.y);
const center = { x: 0, y: 0 };
function pal(i: number, v: number, boss: number, p: number) {
  const max = Math.ceil(
    b.hp[i] *
      b.difficulty(p) *
      (v === 4 ? 4 : v === 6 ? 2 : 1) *
      (boss ? 14 : 1),
  );
  return {
    i,
    v,
    boss,
    x: 0,
    y: 0,
    max,
    h: max,
    r: boss ? 34 : i === 9 ? 9 : v === 4 ? 22 : 13,
    t: 0,
    hit: 0,
    slow: 0,
    skill: 5,
    attack: 1,
    stolen: 0,
    guard: false,
  };
}
export type Pal = ReturnType<typeof pal>;
function run() {
  return {
    phase: "welcome",
    p: 0,
    h: 100,
    time: 0,
    spawn: 2,
    active: 0,
    wait: 0,
    combo: 0,
    ttl: 0,
    gate: 10,
    locked: 0,
    shield: 0,
    reboot: false,
    last: false,
    swarm: 20,
    hole: 0,
    queue: [] as [Point, number, number][],
    enemies: [] as Pal[],
    zones: [] as (Point & { kind: string; t: number; tick: number })[],
    buff: b.powers.map(() => 0),
    drops: [] as (Point & { id: number; t: number })[],
  };
}
export function fresh() {
  return {
    version: 1,
    bytes: 0,
    levels: b.skills.map(() => 0),
    off: b.skills.map(() => false),
    r: run(),
    dex: b.names.map(() => ({ seen: [] as number[], kills: 0, bytes: 0 })),
    stats: {
      attempts: 0,
      lost: 0,
      best: 0,
      kills: 0,
      earned: 0,
      combo: 0,
      bosses: 0,
      play: 0,
      peace: 0,
    },
    settings: {
      sound: 55,
      music: 28,
      shake: true,
      particles: true,
      gore: true,
    },
  };
}
export type Save = ReturnType<typeof fresh>;
export function valid(s: Save) {
  const shape = (a: any, d: any): boolean =>
    Array.isArray(d)
      ? Array.isArray(a) &&
        (!d.length ||
          (a.length === d.length && d.every((x, i) => shape(a[i], x))))
      : typeof d === "object"
        ? a && Object.keys(d).every((k) => shape(a[k], d[k]))
        : typeof a === typeof d &&
          (typeof a !== "number" || Number.isFinite(a));
  return (
    shape(s, fresh()) &&
    s.version === 1 &&
    s.levels.every(
      (n, i) => Number.isInteger(n) && n >= 0 && n <= b.skills[i][2],
    ) &&
    s.dex.every((d) => d.seen.every((i) => b.variants[i])) &&
    (!["bear", "tutorial"].includes(s.r.phase) || s.r.enemies.length === 1) &&
    s.r.queue.every(
      (q) => Array.isArray(q) && shape(q, [{ x: 0, y: 0 }, 0, 0]),
    ) &&
    s.r.enemies.length <= b.limit &&
    s.r.p >= 0 &&
    s.r.p <= 100 &&
    "welcome alert tutorial buy fight break failed ready bear end"
      .split(" ")
      .includes(s.r.phase) &&
    s.r.enemies.every(
      (e) => shape(e, pal(0, 0, 0, 0)) && b.names[e.i] && b.variants[e.v],
    ) &&
    s.r.zones.every((z) => shape(z, { x: 0, y: 0, t: 0, tick: 0, kind: "" })) &&
    s.r.drops.every(
      (z) => shape(z, { x: 0, y: 0, t: 0, id: 0 }) && b.powers[z.id],
    )
  );
}
export class Game {
  s = fresh();
  get r() {
    return this.s.r;
  }
  l = (i: number) => (this.s.off[i] ? 0 : this.s.levels[i]);
  max = () => 100 + 40 * this.l(21);
  radius = () => 21 + 4 * this.l(1) + 30 * +!!this.r.buff[3];
  event = (at: Point, text: string, kind = "", corpse?: Pal) => {};
  grid = new Map<number, Pal[]>();
  get queue() {
    return this.r.queue;
  }
  index() {
    this.grid.clear();
    for (const e of this.r.enemies) {
      const k = Math.floor(e.x / 64) + 100 * Math.floor(e.y / 64);
      if (!this.grid.has(k)) this.grid.set(k, []);
      this.grid.get(k)!.push(e);
    }
  }
  near(a: Point, r: number) {
    const list: Pal[] = [];
    for (
      let x = Math.floor((a.x - r) / 64);
      x <= Math.floor((a.x + r) / 64);
      x++
    )
      for (
        let y = Math.floor((a.y - r) / 64);
        y <= Math.floor((a.y + r) / 64);
        y++
      ) {
        const bucket = this.grid.get(x + y * 100);
        if (bucket)
          for (const e of bucket) if (e.h > 0 && dist(e, a) <= r) list.push(e);
      }
    return list;
  }
  buy(i: number) {
    const s = this.s,
      n = s.levels[i],
      c = b.cost(i, n);
    if (
      n >= b.skills[i][2] ||
      s.bytes < c ||
      b.skills[i][4].some((j) => !s.levels[j]) ||
      (this.r.phase === "buy" && i !== 0)
    )
      return false;
    s.levels[i]++;
    s.bytes -= c;
    if (i === 21) this.r.h += 40;
    if (this.r.phase === "buy") this.r.phase = "fight";
    return true;
  }
  start(tutorial = false) {
    this.s.r = run();
    this.grid.clear();
    this.s.stats.attempts++;
    this.r.h = this.max();
    this.r.phase = tutorial ? "tutorial" : "fight";
    if (tutorial) Object.assign(this.add(0), { x: -125, y: 0 });
  }
  add(i: number, boss = 0) {
    const r = this.r,
      u = rand(),
      v =
        boss || r.phase !== "fight"
          ? 0
          : r.p >= 65 && u < 0.00025
            ? 5
            : r.p >= 40 && u < 0.001
              ? 2
              : r.p >= 20 && u < 0.004
                ? 3
                : r.p >= 10 && u < 0.016
                  ? 4
                  : this.l(32) && u < 0.03
                    ? 1
                    : (this.l(42) && u < 0.03 + 0.05 * this.l(42)) ||
                        (r.p >= 60 && u < 0.055)
                      ? 6
                      : 0;
    const e = pal(i, v, boss, r.p);
    e.max = e.h = Math.ceil(e.h * (1 + 0.35 * this.l(40)));
    const a = rand() * 6.283,
      f =
        1 / Math.max(Math.abs(Math.cos(a)) / 298, Math.abs(Math.sin(a)) / 144);
    e.x = f * Math.cos(a);
    e.y = f * Math.sin(a);
    r.enemies.push(e);
    const d = this.s.dex[i];
    if (!d.seen.includes(v)) d.seen.push(v);
    return e;
  }
  hit(e: Pal, d: number, k: string, depth = 0) {
    if (e.h <= 0) return;
    const l = this.l,
      r = this.r;
    if (e.boss === 2 && r.enemies.some((g) => g.guard && g.h > 0)) return;
    if (k === "blast" && e.i !== 13 && this.near(e, 54).some((g) => g.i === 13))
      return;
    if (e.i === 8) d *= 0.65;
    if (e.h < e.max) d *= 1 + 0.25 * l(4);
    d = Math.max(1, Math.round(d));
    e.h -= d;
    e.hit = 0.13;
    if (e.h > 0) {
      this.event(e, "" + d, k);
      return;
    }
    const s = this.s,
      t = s.stats,
      dx = s.dex[e.i];
    r.combo++;
    r.ttl = 3 + 0.6 * l(33);
    t.combo = Math.max(t.combo, r.combo);
    t.kills++;
    dx.kills++;
    if (e.boss) {
      t.bosses++;
      s.bytes += e.stolen + Math.floor(e.stolen * 0.2);
    }
    const gain =
      b.rewards[e.v] *
      (e.i === 10 ? 4 : 1 + Math.floor(b.hp[e.i] / 8) * (1 + 0.25 * l(30))) *
      (e.boss ? 100 + 50 * l(35) : 1) *
      (1 + 0.2 * l(29)) *
      (rand() < 0.06 * l(31) ? 2 : 1) *
      (1 + 0.25 * l(36)) *
      (1 + 0.2 * l(39)) *
      (1 + 0.35 * l(40)) *
      (k === "blast" ? 1 + 0.25 * l(34) : 1) *
      (r.buff[1] ? 3 : 1) *
      (1 + 2 * l(46)) *
      (1 + (b.combo(r.combo) - 1) * (1 + 0.1 * l(33)));
    const cash = Math.floor(gain) + +(rand() < gain % 1);
    s.bytes += cash;
    t.earned += cash;
    dx.bytes += cash;
    this.event(e, "+" + cash, k, e);
    if (r.phase === "tutorial") {
      r.phase = "buy";
      return;
    }
    if (rand() < 0.004 && r.drops.length < 3)
      r.drops.push({ x: e.x, y: e.y, id: pick(7), t: 12 });
    if (
      !e.boss &&
      r.p < 99 &&
      r.p < r.gate &&
      !r.enemies.some((z) => z.boss && z.h > 0)
    ) {
      const step = 1 / b.quota(r.p);
      r.p = Math.min(
        r.gate,
        r.p + step + Math.min(Math.max(0, t.best - r.p), step * 4 * l(47)),
      );
      t.best = Math.max(t.best, r.p);
    }
    if (l(6) && depth <= l(8) && this.queue.length < 128)
      this.queue.push([
        { x: e.x, y: e.y },
        b.power(l(0)) * 0.65 * l(6),
        depth + 1,
      ]);
    if (l(5) && e.h < 0 && !depth) {
      const other = this.near(e, 65)[0];
      if (other) this.hit(other, (-e.h * l(5)) / 3, "transfer", 1);
    }
  }
  tap(a: Point, slide = false) {
    const r = this.r,
      l = this.l;
    if (r.phase === "bear") {
      const e = r.enemies[0];
      if (e?.t >= 3 && dist(e, a) < 32) {
        r.phase = "end";
        r.p = this.s.stats.best = 100;
      }
      return;
    }
    if (
      !["tutorial", "fight"].includes(r.phase) ||
      (slide && (!l(10) || r.locked))
    )
      return;
    this.index();
    const drop = r.drops.find((z) => dist(z, a) < 22);
    const base = b.power(l(0)) * (r.buff[0] ? 3 : 1) * (l(20) ? 3 : 1);
    if (drop && !slide) {
      r.drops.splice(r.drops.indexOf(drop), 1);
      if (drop.id === 4) r.h = Math.min(this.max(), r.h + 50);
      else if (drop.id === 6) {
        for (const e of r.enemies) this.hit(e, base * 20, "delete");
      } else r.buff[drop.id] = 10;
      this.event(a, b.powers[drop.id]);
      return;
    }
    const targets = this.near(a, this.radius() + 34)
      .filter((e) => dist(a, e) < this.radius() + e.r - 10)
      .sort((x, y) => dist(a, x) - dist(a, y));
    const e = targets[0];
    if (!e) {
      this.event(a, "", "miss");
      return;
    }
    if (e.i === 3 && rand() < 0.14) {
      this.event(e, "Dodge!");
      return;
    }
    const crit = rand() < l(2) * 0.05;
    const d =
      base *
      (crit ? 2 + l(9) : 1) *
      (slide ? (0.7 + 0.25 * l(11)) * (e.i === 11 ? 0.35 : 1) : 1) *
      (1 + l(43) * Math.min(10, targets.length - 1) * 0.1);
    const m = Math.max(1, dist(center, e));
    e.x = Math.min(300, Math.max(-300, e.x + (e.x / m) * l(3) * 2));
    e.y = Math.min(148, Math.max(-148, e.y + (e.y / m) * l(3) * 2));
    e.slow = l(16) * 0.6;
    this.hit(e, d, l(20) ? "delete" : crit ? "crit" : l(16) ? "ice" : "tap");
    if (l(14))
      for (const z of this.near(e, 72)
        .filter((z) => z !== e)
        .slice(0, l(14)))
        this.hit(z, d * 0.6, "bolt");
    if (l(20)) for (const z of this.near(a, 45)) this.hit(z, d, "delete");
    if (l(18))
      for (const z of this.near(a, 85)) {
        z.x += (a.x - z.x) * 0.1 * l(18);
        z.y += (a.y - z.y) * 0.1 * l(18);
      }
    for (const [id, kind] of [
      [15, "fire"],
      [17, "ghost"],
      [19, "hole"],
    ] as const)
      if (l(id) && r.zones.length < 40 && (id !== 19 || !r.hole)) {
        r.zones.push({
          x: a.x,
          y: a.y,
          kind,
          t: id === 19 ? 4 : 0.45 * l(id),
          tick: 0.12,
        });
        if (id === 19) r.hole = 10 - l(id);
      }
  }
  hurt(d: number) {
    const r = this.r,
      l = this.l;
    if (r.phase !== "fight" || r.shield || rand() < 0.05 * l(25)) return;
    r.h -= d * (1 - 0.08 * l(22)) * (1 - 0.07 * l(23));
    this.event(center, "", "hurt");
    if (r.h > 0) return;
    if (l(27) && !r.reboot) {
      r.reboot = true;
      r.h = this.max() / 2;
      r.shield = 3;
    } else if (l(28) && !r.last) {
      r.last = true;
      r.h = 1;
      r.shield = 3;
    } else {
      r.h = 0;
      r.phase = "failed";
      this.s.stats.lost++;
      for (const e of r.enemies) this.s.bytes += e.stolen;
    }
  }
  resume() {
    this.r.phase = "fight";
    this.r.active = 0;
    this.r.spawn = 1;
    this.event(center, "PANIC RESUMED");
  }
  tick(dt: number, blocked = false) {
    const r = this.r,
      l = this.l,
      t = this.s.stats;
    if (r.phase === "break") {
      t.peace += Math.min(dt, r.wait);
      r.wait = Math.max(0, r.wait - dt);
      if (!blocked && !r.wait) this.resume();
      return;
    }
    if (blocked) return;
    if (r.phase === "bear") {
      const e = r.enemies[0];
      e.t += dt;
      e.x = Math.min(-42, e.x + 55 * dt);
      return;
    }
    if (!["fight", "tutorial"].includes(r.phase)) return;
    t.play += dt;
    r.time += dt;
    if (r.phase === "tutorial") {
      const e = r.enemies[0];
      e.x = Math.min(-34, e.x + 12 * dt);
      e.hit -= dt;
      return;
    }
    r.active += dt;
    r.spawn -= dt;
    r.swarm -= dt;
    if ((r.ttl -= dt) <= 0) r.combo = 0;
    for (const k of ["hole", "locked", "shield"] as const)
      r[k] = Math.max(0, r[k] - dt);
    if (l(26) && r.time % 25 < dt) r.shield = 2 * l(26);
    r.h = Math.min(this.max(), r.h + dt * 0.14 * l(24));
    r.buff = r.buff.map((n) => Math.max(0, n - dt));
    r.drops = r.drops.filter((d) => (d.t -= dt) > 0);
    r.enemies = r.enemies.filter((e) => e.h > 0);
    this.index();
    for (const z of r.zones) {
      z.t -= dt;
      z.tick -= dt;
      if (z.tick > 0) continue;
      z.tick = 0.32;
      for (const e of this.near(z, z.kind === "hole" ? 95 : 28)) {
        if (z.kind === "hole") {
          e.x += (z.x - e.x) * 0.36;
          e.y += (z.y - e.y) * 0.36;
        }
        this.hit(
          e,
          b.power(l(0)) *
            (z.kind === "fire" ? 0.25 : z.kind === "ghost" ? 0.5 : 1),
          z.kind,
        );
      }
    }
    r.zones = r.zones.filter((z) => z.t > 0);
    for (let j = 0; j < 12 && this.queue.length; j++) {
      const [e, d, n] = this.queue.shift()!;
      this.event(e, "", "ring");
      for (const z of this.near(e, 40 + 14 * l(7))) this.hit(z, d, "blast", n);
    }
    const boss = r.enemies.find((e) => e.boss);
    if (!boss && r.p === r.gate && r.enemies.length < b.limit) {
      const id = r.gate === 99 ? 2 : ((r.gate / 10 - 1) % 4) + 1;
      this.add([4, 0, 1, 12][id - 1], id);
      r.gate = r.p === 99 ? 100 : Math.min(99, r.gate + 10);
      return;
    }
    if (!r.enemies.length && r.p === 99) {
      r.phase = "bear";
      Object.assign(this.add(4), { x: -205, y: 0, r: 10 });
      return;
    }
    if (r.active >= b.breakAfter && !r.enemies.length) {
      r.phase = "break";
      r.wait = b.rest;
      r.zones = [];
      return;
    }
    if (r.active < b.breakAfter && !boss && r.p < 99 && r.spawn <= 0) {
      const i = pick(Math.min(15, 1 + Math.floor(r.p / 4)));
      let count =
        (i === 1 ? 3 : 1) +
        l(38) +
        +(rand() < 0.2 * l(41)) +
        Math.floor(r.p / 20);
      if (r.swarm <= 0) {
        count += 12 * l(44) + 60 * l(46);
        r.swarm = 18;
      }
      while (count-- && r.enemies.length < b.limit) this.add(i);
      r.spawn = b.spawnInterval(r.p, l(37), l(45));
    }
    for (const e of r.enemies) {
      if (e.h <= 0) continue;
      e.hit -= dt;
      if (r.buff[2]) continue;
      const step = dt * (r.buff[5] ? 0.4 : 1);
      e.t += step;
      e.slow -= step;
      let v =
        b.speed[e.i] *
        (1 + r.p * 0.012) *
        (1 + 0.2 * l(39)) *
        (e.slow > 0 ? 0.42 : 1);
      if (e.v === 3) v *= 1 + 0.85 * Math.sin(e.t * 11);
      if (e.i === 5) v *= e.t % 1.5 < 0.34 ? 5 : 0.15;
      if (e.i === 6 && e.h < e.max) v *= 2;
      if (e.boss) {
        v *= 0.55;
        e.skill -= step;
        if (e.skill <= 0) {
          if (e.boss === 1) r.locked = 2;
          if (
            e.boss === 2 &&
            !r.enemies.some((z) => z.guard) &&
            r.enemies.length < 315
          )
            for (let j = 0; j < 3; j++) this.add(0).guard = true;
          if (e.boss === 3) {
            e.x *= 0.24;
            e.y *= 0.24;
            e.attack = 1.5;
          }
          if (e.boss === 4) {
            const n = Math.floor(this.s.bytes * 0.15);
            this.s.bytes -= n;
            e.stolen += n;
            this.event(e, "−" + n);
          }
          e.skill = 8;
        }
      }
      const m = dist(center, e);
      if (m > 15 + e.r * 0.7) {
        const side = e.i === 7 || e.v === 3 ? Math.sin(e.t * 5) : 0;
        const x = e.x;
        e.x += ((-x + e.y * side) * v * step) / m;
        e.y += ((-e.y - x * side) * v * step) / m;
      } else if ((e.attack -= step) <= 0) {
        this.hurt((e.boss ? 9 : e.i === 12 ? 4 : 2) * (1 + r.p * 0.02));
        e.attack = 1;
      }
    }
  }
}
