export function surface(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  const c = el.getContext("2d")!;
  c.imageSmoothingEnabled = false;
  return c;
}
export function paint(c: CanvasRenderingContext2D) {
  function box(x: number, y: number, w: number, h: number, col: string) {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function oval(x: number, y: number, w: number, h: number, col: string) {
    for (let i = -h + 1; i < h; i++) {
      const d = Math.round(w * Math.sqrt(1 - (i * i) / h / h));
      box(x - d, y + i, d * 2, 1, col);
    }
  }
  return { box, oval };
}
const ink = "#432739",
  pink = "#ff8890",
  cream = "#fff1cf",
  white = "#fffff2";
function sprite(i: number, f: number) {
  const c = surface(36, 40),
    { box: q, oval: o } = paint(c);
  const a =
    "fff6e9 ffd84a b2abc7 ffa255 b97446 87dc62 e29b5a f26a34 93c55a ffb566 ff9ba4 b47952 9796ac fff5df 99b9e5".split(
      " ",
    )[i];
  const fur = "#" + a,
    shade =
      "e9bdba f69a31 827598 d56535 88412e 44aa58 9d502a b8462d 478856 d97037 df6180 743937 58526c e2c7b9 6880bc".split(
        " ",
      )[i];
  const dark = "#" + shade;
  function puff(x: number, y: number, w: number, h: number, color = fur) {
    o(x, y, w, h, ink);
    o(x, y, w - 2, h - 2, dark);
    o(x, y - 1, w - 2, h - 3, color);
  }
  for (const s of [-1, 1]) {
    puff(18 + s * 4, 36 + (f === 1 ? s : f === 2 ? -s : 0), 5, 4);
    puff(18 + s * 8, 30 + (f === 1 ? -s : s), 5, 5);
  }
  puff(18, 30, 9, 8, i === 8 ? "#499755" : fur);
  o(18, 32, 5, 4, cream);
  if (i === 11)
    for (let j = 0; j < 7; j++)
      for (let k = 0; k < 9; k++)
        q(
          5 + j * 4 - Math.floor(k / 2),
          6 + k + Math.abs(j - 3),
          1 + k,
          1,
          ink,
        );
  for (const s of [-1, 1]) {
    const x = 18 + s * 9;
    if (!i) {
      puff(x, 11, 5, 12);
      o(x, 10, 2, 7, pink);
    } else if ([3, 7, 10].includes(i)) {
      for (let k = 0; k < 12; k++) {
        const w = 2 + Math.floor(k * 0.53),
          u = x + s * 2;
        q(u - w, k + 4, w * 2, 1, ink);
        if (k > 2) q(u - w + 2, k + 4, w * 2 - 4, 1, i === 7 ? dark : pink);
      }
    } else if (i === 6 || i === 13) puff(x + 4 * s, 18, 5, 9, dark);
    else if (![1, 8, 11].includes(i)) {
      const r = i === 14 ? 8 : i === 2 ? 7 : 6;
      puff(x + (i === 14 ? 1 : 0) * s, i === 14 ? 19 : 11, r, r + 1);
      o(x + s, i === 14 ? 19 : 11, r - 3, r - 3, i === 4 ? dark : pink);
    }
  }
  if (i === 1) {
    q(14, 6, 3, 6, ink);
    q(18, 5, 3, 6, ink);
  }
  puff(18, 20, 15, 12, i === 11 ? "#ffd3a4" : fur);
  if (i === 13)
    for (let j = 0; j < 5; j++)
      o(10 + j * 4, 12 + Math.abs(j - 2), 4, 4, white);
  if (i === 3 || i === 12)
    for (let j = -1; j <= 1; j++) q(17 + j * 3, 10, 2, j ? 3 : 5, dark);
  if (i === 8) q(15, 11, 6, 2, "#c9f878");
  if (i === 4 || i === 6 || i === 9 || i === 7) o(18, 24, 6, 5, cream);
  for (const s of [-1, 1]) {
    const x = 18 + s * 7;
    if (i === 12 || (i === 6 && s === -1)) o(x, 19, 5, 5, dark);
    if (i === 7 || i === 9) o(x, 24, 5, 3, cream);
    if (f === 3) {
      for (let j = 0; j < 5; j++) {
        q(x - 3 + j, 17 + j, 2, 1, ink);
        q(x + 1 - j, 17 + j, 2, 1, ink);
      }
    } else {
      q(x - 2, 17, 4, 5, ink);
      q(x - 1, 17, 2, 2, white);
    }
    q(x - 2 + s * 2, 23, 4, 2, pink);
  }
  q(16, 21, 4, 2, i === 0 || i === 2 ? pink : ink);
  q(17, 23, 2, 2, ink);
  q(15, 24, 2, 1, ink);
  q(19, 24, 2, 1, ink);
  if (i === 1 || i === 10) {
    o(18, 23, 6, 4, ink);
    o(18, 23, 5, 3, i === 1 ? "#ff9527" : "#ff7a90");
    if (i === 10) {
      q(15, 22, 1, 2, ink);
      q(20, 22, 1, 2, ink);
    }
  }
  if (i === 14) {
    q(14, 21, 8, 11, ink);
    q(16, 21, 4, 10, fur);
    q(16, 26, 4, 1, dark);
  }
  return c.canvas;
}
export const sprites = Array.from({ length: 15 }, (_, i) =>
  [0, 1, 2, 3].map((f) => sprite(i, f)),
);
export function meadow(title: boolean) {
  const c = surface(800, 420),
    { box: q, oval: o } = paint(c);
  let seed = 41;
  const rand = (n: number) =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  q(0, 0, 800, 420, "#98df64");
  for (let j = 0; j < 520; j++)
    o(
      rand(800),
      rand(420),
      10 + rand(43),
      5 + rand(12),
      ["#a7e865", "#90d961", "#b0e965", "#9ce269"][rand(4)],
    );
  if (title) {
    for (let y = 180; y < 420; y++) {
      const x = Math.round(400 + Math.sin(y / 33) * 16),
        w = Math.floor(27 + (y - 180) * 0.47);
      q(x - w, y, w * 2, 1, "#ffdb92");
      for (let j = 0; j < 3; j++)
        q(x - w + rand(2 * w), y, rand(7), 2, "#f9c57e");
    }
  }
  for (let j = 0; j < 5700; j++) {
    const x = rand(800),
      y = rand(420);
    if (title && Math.abs(x - 400) < 35 + (y - 180) * 0.47) continue;
    const a = ["#71c85b", "#d2f880", "#7bcf54"][rand(3)];
    q(x, y, 4, 1, a);
    q(x + 1, y - 2, 1, 2, a);
    q(x + 3, y - 1, 2, 1, a);
    if (j % 16 === 0) {
      q(x, y, 2, 5, "#399858");
      q(x - 2, y + 2, 5, 2, "#56b754");
      const p = ["#fffdea", "#ff8cac", "#ffef54"][rand(3)];
      q(x - 2, y - 2, 6, 2, p);
      q(x, y - 4, 2, 6, p);
      q(x, y - 2, 2, 2, "#ff9038");
    }
  }
  if (title) {
    for (let j = 0; j < 10; j++)
      q(0, j * 18, 800, 18, "hsl(190 89% " + (69 + j * 2) + "%)");
    for (let j = 0; j < 20; j++) {
      const x = rand(800),
        y = rand(110);
      for (let k = 0; k < 5; k++) o(x + k * 14, y, 22, 8 + rand(16), "#fffef2");
      q(x - 24, y, 100, 6, "#fffef2");
    }
    for (let j = 0; j < 2; j++)
      for (let x = 0; x < 860; x += 55)
        o(x, 175 + j * 11, 72, 30 + rand(40), j ? "#70cf85" : "#68ced1");
    q(0, 192, 800, 25, "#9be264");
    for (const y of [170, 185]) {
      q(0, y, 800, 8, "#b07050");
      q(0, y, 800, 5, "#ffe6ac");
    }
    for (let x = 0; x < 800; x += 18) {
      q(x, 163, 11, 34, "#ab6847");
      q(x, 161, 9, 33, "#fff0bc");
      q(x + 2, 159, 5, 5, "#fff0bc");
      q(x + 3, 171, 2, 2, "#be9264");
    }
  }
  function tree(x: number, y: number, s: number) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    o(0, 0, 29, 7, "#58b65a");
    q(-8, -30, 16, 32, "#633b39");
    q(-5, -29, 10, 29, "#bd6842");
    q(-4, -19, 3, 17, "#ed9753");
    for (const [u, v, w] of [
      [-13, -28, 19],
      [13, -28, 19],
      [0, -44, 23],
      [0, -29, 17],
    ]) {
      o(u, v, w, w - 2, "#27664e");
      o(u, v - 2, w - 2, w - 5, "#319957");
      o(u, v - 6, w - 3, w - 8, "#67c749");
      o(u - 3, v - 10, w - 8, w - 13, "#a1e344");
      for (let j = 0; j < 6; j++)
        q(u + rand(20) - 14, v - rand(12) - 4, 5, 3, "#c9ef54");
    }
    for (const [u, v] of [
      [-19, -29],
      [9, -44],
      [15, -20],
    ]) {
      o(u, v, 4, 5, "#943841");
      o(u, v - 1, 4, 4, "#ff5850");
      q(u - 2, v - 3, 2, 2, white);
    }
    c.restore();
  }
  if (title) {
    for (const x of [40, 118, 675, 765, 174, 623]) tree(x, 205 + rand(33), 1.6);
    tree(90, 288, 2);
    tree(716, 304, 2);
  } else
    for (let j = 0; j < 30; j++) {
      let x = rand(800);
      tree(
        x,
        Math.abs(x - 400) > 274 ? rand(420) : j % 2 ? 58 : 424,
        0.65 + rand(4) * 0.1,
      );
    }
  for (let j = 0; j < 36; j++) {
    const x = rand(800),
      y = title ? 235 + rand(185) : rand(420);
    if (Math.abs(x - 400) < (title ? 128 : 60)) continue;
    o(x, y, 7, 2, "#65ba53");
    q(x - 2, y - 6, 4, 6, cream);
    o(x, y - 7, 6, 5, "#b63a46");
    o(x, y - 8, 6, 4, "#ff5346");
    q(x - 3, y - 10, 2, 2, white);
    q(x + 1, y - 8, 3, 2, white);
  }
  return c.canvas;
}
export function phone(c: CanvasRenderingContext2D, h: number, t: number) {
  const { box: q, oval: o } = paint(c);
  o(0, 21, 22, 6, "#488e62");
  for (const [w, y, col] of [
    [17, -27, ink],
    [15, -25, "#aa87ca"],
    [14, -26, "#fffaff"],
    [12, -22, ink],
    [11, -21, "#45ceda"],
  ] as const) {
    q(-w, y, w * 2, -2 * y, col);
    q(1 - w, y - 1, w * 2 - 2, 2 - 2 * y, col);
  }
  q(-6, -23, 12, 4, ink);
  q(-5, 17, 10, 2, white);
  q(-11, -9, 22, 22, "#82f0dd");
  for (const s of [-1, 1]) {
    q(s * 5 - 1, -4, 2, 5, ink);
    q(s * 7 - 2, 2, 4, 2, pink);
  }
  q(-2, 4, 4, 2, ink);
  q(-3, 3, 1, 2, ink);
  q(2, 3, 1, 2, ink);
  for (let j = 0; j < Math.floor((1 - h) * 4); j++)
    for (let k = 0; k < 17; k++)
      q(
        (j % 2 ? -1 : 1) * (10 - k * 0.6 + Math.sin(k) * 2),
        (j < 2 ? -1 : 1) * (20 - k),
        2,
        2,
        ink,
      );
  if (h < 0.26)
    for (let j = 0; j < 6; j++)
      q(Math.sin(t * 11 + j) * 19, Math.cos(t * 5 + j) * 27, 5, 2, "#ffec60");
}
