import { paint, phone, sprites, meadow } from "./art";
import { Game, type Pal, type Point } from "./game";
import { bosses, powers, variants } from "./balance";
const canvas = document.querySelector("canvas")!,
  c = canvas.getContext("2d")!;
const bg = meadow(false),
  title = meadow(true);
const { box: q, oval: o } = paint(c);
const ink = "#402842";
const fx = Array.from({ length: 280 }, () => ({
  x: 0,
  y: 0,
  t: 0,
  life: 0,
  text: "",
  kind: "",
  e: undefined as Pal | undefined,
  vx: 0,
  vy: 0,
}));
let ptr = 0,
  shake = 0,
  t = 0,
  scale = 1,
  low = false;
export const camera = { zoom: 1 };
export function local(x: number, y: number) {
  return { x: (x - innerWidth / 2) / scale, y: (y - innerHeight / 2) / scale };
}
export function reset() {
  fx.forEach((f) => (f.t = 0));
  camera.zoom = 1;
}
export function effect(g: Game, a: Point, text: string, kind: string, e?: Pal) {
  const n = g.s.settings.particles && !low ? (e ? 10 : 3) : 0;
  if (kind === "hurt" || kind === "ring" || kind === "crit")
    shake = g.s.settings.shake ? 3 : 0;
  for (let j = 0; j <= n; j++) {
    const life = j ? 0.35 : e ? 2.2 : kind === "ring" ? 0.35 : 1;
    Object.assign(fx[ptr++ % fx.length], {
      x: a.x,
      y: a.y,
      t: life,
      life,
      text: j ? "" : text,
      kind: j ? "dust" : kind,
      e: j ? undefined : e,
      vx: Math.random() * 110 - 55,
      vy: -Math.random() * 85,
    });
  }
}
function label(
  s: string,
  x: number,
  y: number,
  size = 14,
  col = "white",
  bubble = false,
) {
  c.font = size + 'px "Jersey 10", monospace';
  c.textAlign = "center";
  c.lineWidth = 3;
  c.lineJoin = "round";
  const w = Math.ceil(c.measureText(s).width / 2) + 5;
  x = Math.round(Math.max(w - 318, Math.min(x, 318 - w)));
  y = Math.round(Math.max(-135, y));
  if (bubble) {
    q(x - w - 2, y - size - 2, 2 * w + 4, size + 8, ink);
    q(x - w, y - size, 2 * w, size + 4, "#fffde5");
    q(x - 2, y + 4, 5, 4, ink);
  } else {
    c.strokeStyle = ink;
    c.strokeText(s, x, y);
  }
  c.fillStyle = bubble ? ink : col;
  c.fillText(s, x, y);
}
function animal(i: number, x: number, y: number, r: number, f: number) {
  c.drawImage(
    sprites[i][f],
    Math.round(x - r),
    Math.round(y - r * 1.16),
    2 * r,
    Math.round(2.22 * r),
  );
}
function wildlife(home: boolean, peace: boolean) {
  for (let j = 0; j < 6; j++) {
    const x = ((t * 22 + j * 131) % 740) - 370,
      y = -120 + j * 8 + Math.sin(t + j) * 10;
    for (let k = -4; k <= 4; k++)
      q(x + k, y - Math.abs(k) * Math.sin(t * 6 + j), 2, 2, "#565477");
  }
  for (let j = 0; j < (peace ? 19 : 8); j++) {
    const x = Math.sin(j * 72) * 295 + Math.sin(t + j) * 15,
      y =
        (home ? 96 : 0) +
        Math.cos(j * 7) * (home ? 53 : 125) +
        Math.sin(t * 2 + j) * 6;
    for (const s of [-1, 1])
      o(
        x + s * 2,
        y,
        1 + Math.round(Math.abs(Math.cos(t * 8)) * 2),
        3,
        ["#fd66a3", "#fff067", "#69cfff"][j % 3],
      );
    q(x - 1, y, 2, 4, ink);
  }
}
function drawPal(e: Pal, g: Game) {
  const { x, y, r, i, v } = e;
  const col = [
    "",
    "#ffcb17",
    "hsl(" + t * 250 + " 99% 69%)",
    "#db42fa",
    "#ff9153",
    "#54edff",
    "#ac65fb",
  ][v];
  o(x, y + r - 1, r, 4, "#34764366");
  if (col || e.guard) o(x, y, r + 3, r + 2, col || "#ffef89");
  if (e.hit > 0) c.globalAlpha = 0.55;
  animal(
    i,
    x + e.hit * (e.hit > 0 ? 17 : 0),
    y + Math.round(Math.sin(e.t * 12)),
    r,
    1 + (Math.floor(e.t * 6) % 2),
  );
  c.globalAlpha = 1;
  if (g.r.phase === "bear") {
    if (e.t >= 3)
      label("If I go away, will everyone be safe?", x, y - 21, 16, ink, true);
    return;
  }
  const top = y - r - 6;
  q(x - r - 1, top - 1, r * 2 + 2, 5, ink);
  q(
    x - r,
    top,
    Math.ceil((2 * r * e.h) / e.max),
    3,
    e.h / e.max > 0.4 ? "#5aff91" : "#ff4854",
  );
  if (v) label(variants[v], x, top - 3, 12, col);
  if (e.boss) {
    if (e.boss === 2) {
      q(x - 10, top + 6, 20, 7, "gold");
      for (let j = -1; j <= 1; j++) q(x + j * 8 - 2, top + 2, 4, 5, "gold");
    }
    label(
      e.skill < 2
        ? ["", "Swipe jam!", "Guards incoming!", "Charge!", "Byte theft!"][
            e.boss
          ]
        : bosses[e.boss - 1],
      x,
      top - 4,
      16,
      e.skill < 2 ? "#ff6347" : "#ffff97",
    );
  }
}
export function draw(g: Game, home: boolean, dt: number) {
  t += dt;
  if (dt > 0.04) low = true;
  else if (dt < 0.02) low = false;
  const dpr = Math.min(devicePixelRatio, 2);
  const w = Math.round(innerWidth * dpr),
    h = Math.round(innerHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    c.imageSmoothingEnabled = false;
  }
  const r = g.r,
    peace = r.phase === "break";
  scale = home
    ? Math.max(innerWidth / 800, innerHeight / 420)
    : Math.min(innerWidth / 640, innerHeight / 360) * camera.zoom;
  const z = scale * dpr;
  c.setTransform(1, 0, 0, 1, 0, 0);
  q(0, 0, w, h, "#5da858");
  c.setTransform(z, 0, 0, z, w / 2 + Math.sin(t * 150) * shake * z, h / 2);
  shake = Math.max(0, shake - dt * 18);
  c.drawImage(home ? title : bg, -400, -210);
  if (peace) {
    c.save();
    c.globalAlpha = Math.min(1, (30 - r.wait) / 5);
    for (const [j, color] of [
      "#ff6274",
      "#ffab53",
      "#fff776",
      "#54e08a",
      "#55bcff",
      "#a982ed",
    ].entries()) {
      c.beginPath();
      c.strokeStyle = color;
      c.lineWidth = 6;
      c.arc(0, 86, 207 - j * 6, Math.PI, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }
  for (let j = 0; j < 4; j++)
    o(((j * 230 + t * 9) % 980) - 490, j * 97 - 135, 93, 30, "#2851750c");
  for (let j = 0; j < 105; j++) {
    const x = Math.sin(j * 24) * 360,
      y = home ? 46 + (j % 30) * 5 : Math.cos(j * 11) * 165;
    if (home && Math.abs(x) < 120) continue;
    q(x, y, 3, 1, "#6cbb4f");
    q(x + Math.sin(t * 3 + j), y - 2, 1, 2, "#6cbb4f");
  }
  wildlife(home, peace);
  if (home) {
    const u = Math.min(innerWidth / scale / 640, innerHeight / scale / 380);
    c.scale(u, u);
    for (const [j, [i, x, y, size]] of [
      [1, -252, 111, 29],
      [3, 251, 103, 30],
      [0, 162, 60, 48],
      [4, -156, 56, 54],
    ].entries()) {
      const a = x + Math.sin(t * 0.7 + j) * 12,
        b = y + Math.sin(t * 4 + j) * 2;
      o(a, b + size - 5, size, 9, "#538a5777");
      animal(i, a, b, size, 1 + (Math.floor(t * 3 + j) % 2));
    }
    return;
  }
  if (!peace && r.p > 20) {
    q(-400, -210, 800, 420, "rgba(112,32,146," + (r.p - 20) / 240 + ")");
    for (let j = 0; j < r.p / 5; j++)
      q(
        Math.sin(j * 17 + Math.floor(t * 3)) * 320,
        Math.cos(j * 3) * 165,
        12 + j,
        3,
        j % 2 ? "#ff28bc66" : "#3affdf66",
      );
  }
  for (const f of fx)
    if (f.t > 0) {
      f.t -= dt;
      const u = f.life - f.t;
      c.globalAlpha = Math.max(0, Math.min(1, f.t * 2));
      if (f.kind === "dust") {
        q(f.x + u * f.vx, f.y + u * f.vy + u * u * 160, 3, 3, "#fff584");
      }
      if (f.kind === "ring") {
        c.strokeStyle = "#ffef8a";
        c.lineWidth = 3;
        c.beginPath();
        c.arc(f.x, f.y, u * (40 + 14 * g.l(7)) * 3, 0, 7);
        c.stroke();
      }
      if (f.e) {
        const k = f.kind;
        if (
          f.e.v !== 3 &&
          !["delete", "blast", "hole", "bolt", "ice", "fire"].includes(k)
        ) {
          if (g.s.settings.gore) o(f.x, f.y + 5, 14, 5, "#c43354");
          c.save();
          c.translate(f.x, f.y);
          c.rotate(Math.min(1, u * 7) * 1.57);
          if (k === "crit") c.scale(0.35, 1.4);
          animal(f.e.i, 0, 0, f.e.r, 3);
          c.restore();
        } else if (k === "hole") {
          if (u < 0.7) {
            c.save();
            c.translate(f.x, f.y);
            c.rotate(u * 13);
            animal(f.e.i, 0, 0, Math.ceil(f.e.r * (1 - u / 0.7)), 3);
            c.restore();
          }
        } else if (k === "fire" && u < 1) {
          c.save();
          c.translate(f.x, f.y);
          c.scale(1, 1 - u);
          animal(f.e.i, 0, 0, f.e.r, 3);
          c.restore();
          for (let i = 0; i < 6; i++)
            o(
              f.x - 10 + 4 * i,
              f.y - 18 * ((u * 3 + i * 0.14) % 1),
              4,
              6,
              i % 2 ? "#ff741f" : "#ffdc34",
            );
        } else if (k === "bolt") {
          if (u < 0.22) {
            for (let j = 0; j < 9; j++)
              q(f.x + Math.sin(j * 2) * 4, f.y - j * 6, 5, 8, "white");
            o(f.x, f.y, 15, 15, "#fff799");
          } else o(f.x, f.y, 11, 4, "#544557");
        } else if (k === "ice" && u < 0.27) {
          animal(f.e.i, f.x, f.y, 13, 3);
          o(f.x, f.y, 15, 17, "#8df9ffac");
        } else if (u < 0.85) {
          const v = k === "ice" ? u - 0.27 : u;
          for (let i = 0; i < 14; i++) {
            const x = Math.sin(i * 24),
              y = Math.cos(i * 24);
            if (k === "delete" || f.e.v === 3)
              q(
                f.x + x * 14 + Math.sin(i * t) * 4,
                f.y + y * 12 - v * 37,
                4,
                3,
                i % 2 ? "#f889ff" : "#53f7ff",
              );
            else
              q(
                f.x + x * (8 + v * 42),
                f.y + y * (9 + v * 40) + v * v * 46,
                4,
                4,
                k === "ice" ? "#c0fcff" : i % 2 ? "#ff7052" : "#ffdf7c",
              );
          }
        }
      }
      c.globalAlpha = 1;
    }
  for (const a of r.zones) {
    o(
      a.x,
      a.y,
      a.kind === "hole" ? 35 : 14,
      15,
      a.kind === "hole" ? ink : a.kind === "fire" ? "#fa5225a0" : "#fffc",
    );
    o(a.x, a.y, 9, 7, "#ffcd55");
  }
  if (r.shield) o(0, 0, 37, 36, "#63ecff99");
  phone(c, r.h / g.max(), t);
  if (!r.h)
    for (let i = 0; i < 38; i++) {
      const z = (t * 2) % 2;
      q(
        Math.sin(i) * z * 55,
        Math.cos(i) * z * 55,
        4,
        6,
        i % 2 ? "#fff" : "#88edff",
      );
    }
  for (const e of r.enemies) if (e.h > 0) drawPal(e, g);
  const e = r.enemies[0];
  if (e && r.phase === "fight" && r.time % 18 > 15 && !e.boss)
    label(
      [
        "Please don’t delete me!",
        "I haven’t even had breakfast!",
        g.l(10) ? "HE UNLOCKED SWIPING!" : "EVERYONE RUN!",
        "I miss the old version of this app.",
        e.i ? "Help!" : "I’m literally a bunny.",
      ][Math.floor(r.time / 18) % 5],
      e.x,
      e.y - e.r - 21,
      14,
      ink,
      true,
    );
  for (const a of r.drops) {
    const y = a.y + Math.sin(t * 5) * 3;
    o(a.x, y, 13, 13, ink);
    o(
      a.x,
      y,
      11,
      11,
      [
        "#ff6c59",
        "#ffbf35",
        "#84faff",
        "#ff9fca",
        "#7dfa7c",
        "#c8a5ff",
        "#fb4a76",
      ][a.id],
    );
    label(["×3", "B", "II", "+", "+", "S", "!"][a.id], a.x, y + 5, 17);
    label(powers[a.id], a.x, y - 16, 14, "white");
  }
  for (const f of fx)
    if (f.t > 0 && f.text && f.life - f.t < 1)
      label(
        f.text,
        f.x,
        f.y - 12 - 32 * (f.life - f.t),
        f.text === "PANIC RESUMED" ? 32 : 16,
        f.e ? "#ffe550" : "white",
      );
}
