/// <reference types="vite/client" />
import "./style.css";
import { Game, fresh, valid, type Point, dist } from "./game";
import * as b from "./balance";
import { sprites } from "./art";
import { camera, draw, local, effect, reset } from "./view";
import { enable, beep, music } from "./sound";
const g = new Game(),
  main = document.querySelector("main")!,
  canvas = document.querySelector("canvas")!;
const $ = (id: string) => document.getElementById(id)!;
const btn = (id: string, title: string, cls = "", disabled = false) =>
  `<button data-act="${id}" class="${cls}" ${disabled ? "disabled" : ""}>${title}</button>`;
const img = (i: number, size = "", hidden = false) =>
  `<img alt="" class="${size}" style="${hidden ? "filter:brightness(.2)" : ""}" src="${sprites[i][0].toDataURL()}">`;
const fmt = (n: number) => Math.floor(n).toLocaleString("en-US");
const clock = (n: number) =>
  Math.floor(n / 60) + "m " + Math.floor(n % 60) + "s";
let slot = 0,
  menu = "",
  phase = "",
  selected = 0,
  portrait = false;
const key = (i: number) => "pocket-panic-" + i;
function warn() {
  document.querySelector("output")!.textContent =
    "Save unavailable. Check browser storage.";
}
function get(k: string) {
  try {
    return localStorage.getItem(k);
  } catch {
    warn();
    return null;
  }
}
function put(k: string, v: string) {
  try {
    localStorage.setItem(k, v);
    return true;
  } catch {
    warn();
    return false;
  }
}
function read(i: number) {
  const data = get(key(i));
  if (data === null) return null;
  try {
    const s = JSON.parse(data);
    if (valid(s)) return s;
  } catch {}
  return false;
}
function save() {
  return slot
    ? put(key(slot), JSON.stringify(g.s))
    : put("prefs", JSON.stringify(g.s.settings));
}
function load(i: number) {
  const s = read(i);
  if (s === false) return;
  const settings = g.s.settings;
  g.s = s || fresh();
  if (!s) g.s.settings = settings;
  slot = i;
  reset();
  put("recent", "" + i);
  save();
  show();
}
const slots = [1, 2, 3];
function home() {
  slot = 0;
  g.s = fresh();
  reset();
  try {
    const s = fresh();
    s.settings = JSON.parse(get("prefs") || "null");
    if (valid(s)) g.s.settings = s.settings;
  } catch {}
  show("home");
}
function stats() {
  const t = g.s.stats,
    top = g.s.dex.map((d) => d.kills);
  return [
    ["Eliminations", fmt(t.kills)],
    ["Lifetime Bytes", fmt(t.earned)],
    ["Best deletion", t.best.toFixed(2) + "%"],
    ["Best combo", t.combo],
    ["Attempts", t.attempts],
    ["Phones lost", t.lost],
    ["Bosses", t.bosses],
    ["Most deleted", t.kills ? b.names[top.indexOf(Math.max(...top))] : "—"],
    ["Combat", clock(t.play)],
    ["Scenery", clock(t.peace)],
  ]
    .map(([k, v]) => `<div class=row>${k}<b>${v}</b></div>`)
    .join("");
}
function awards() {
  const t = g.s.stats;
  return [
    ["Animal Control", t.kills >= 100, "100 eliminations"],
    ["Fat Finger", g.l(1) > 0, "Buy Fat Finger"],
    ["Touch Grass", t.peace >= 29.99, "30 peaceful seconds"],
    ["Pocket Change", t.earned >= 1000, "Earn 1,000 Bytes"],
    ["Overpopulation Problem", g.s.levels[45] > 0, "Buy Overpopulation"],
    ["Definitely Not a Psychopath", t.kills >= 10000, "10,000 eliminations"],
  ]
    .map(
      ([name, ok, goal]) =>
        `<div class=row>${ok ? "★" : "☆"} ${name}<small>${goal}</small></div>`,
    )
    .join("");
}
const fingers = new Map<
  number,
  Point & { start: Point; moved: boolean; last: number }
>();
function show(page = "") {
  fingers.clear();
  pinch = false;
  const s = g.s,
    r = g.r;
  phase = r.phase;
  menu = page;
  const close = btn("back", "Back", "pink");
  const panel = (title: string, body: string, exit = true, cls = "") => {
    main.innerHTML = `<section class="${cls}"><header><h2>${title}</h2>${exit ? close : ""}</header>${body}</section>`;
  };
  if (page === "home") {
    const recent = Number(get("recent"));
    main.innerHTML = `<div class=home><h1>POCKET<span>PANIC</span></h1>${btn("new", "▶ Play", "green")}${slots.includes(recent) && read(recent) ? btn("slot" + recent, "Continue", "blue") : ""}${btn("slots", "Save Slots", "pink")}<nav>${btn("settings", "Settings")}${btn("credits", "Credits")}</nav><div class=brand>Made by Tirannical Games</div></div>`;
    return;
  }
  if (page === "slots")
    return panel(
      "Save Slots",
      slots
        .map((i) => {
          const d = read(i);
          return (
            "<p>" +
            btn(
              "slot" + i,
              "Slot " +
                i +
                " · " +
                (d === false
                  ? "Damaged or incompatible"
                  : d
                    ? d.r.p.toFixed(2) + "% · " + fmt(d.bytes) + " B"
                    : "New game"),
              d ? "blue" : "green",
              d === false,
            ) +
            (d !== null ? btn("erase" + i, "Erase", "pink") : "") +
            "</p>"
          );
        })
        .join(""),
    );
  if (page.startsWith("erase"))
    return panel(
      "Erase slot " + page.slice(-1) + " permanently?",
      btn("confirm" + page.slice(-1), "Erase save", "pink") +
        btn("slots", "Cancel"),
    );
  if (page === "settings")
    return panel(
      "Settings",
      Object.entries(s.settings)
        .map(
          ([k, v]) =>
            `<label class=row>${({ shake: "Screen shake", particles: "Extra particles", gore: "Pixel blood", sound: "Sound volume", music: "Music volume" } as Record<string, string>)[k]}<input id="${k}" type="${typeof v === "number" ? "range" : "checkbox"}" ${typeof v === "number" ? "value=" + v : v ? "checked" : ""}></label>`,
        )
        .join(""),
    );
  if (page === "credits")
    return panel(
      "Credits",
      img(4, "hero") +
        "<h2>Pocket Panic</h2><p>Made by Tirannical Games</p><p>Jersey 10 typeface · SIL Open Font License</p>",
    );
  if (page === "pause")
    return panel(
      "Paused",
      btn("back", "Resume", "green") +
        btn("settings", "Settings") +
        btn("exit", "Save & Exit"),
      false,
    );
  if (page === "stats")
    return panel("Statistics", stats() + "<h2>Achievements</h2>" + awards());
  if (page === "dex")
    return panel(
      "Paldex · " +
        Math.floor((s.dex.filter((d) => d.seen.length).length / 15) * 100) +
        "%",
      "<div class=grid>" +
        s.dex
          .map((d, i) =>
            btn(
              "pal" + i,
              img(i, "", !d.seen.length) +
                "<br>" +
                (d.seen.length ? b.names[i] : "???"),
              "",
              !d.seen.length,
            ),
          )
          .join("") +
        "</div>",
    );
  if (page.startsWith("pal")) {
    const i = +page.slice(3),
      d = s.dex[i];
    return panel(
      b.names[i],
      img(i, "hero") +
        "<p>" +
        b.jokes[i] +
        "</p><p>" +
        b.hp[i] +
        " HP · " +
        b.traits[i] +
        " · " +
        b.speed[i] +
        " px/s</p><p>" +
        fmt(d.kills) +
        " deleted · " +
        fmt(d.bytes) +
        " Bytes</p><p>" +
        d.seen.map((j) => b.variants[j]).join(" · ") +
        "</p>",
    );
  }
  if (page === "tree" || (!page && ["ready", "buy"].includes(phase))) {
    menu = "tree";
    return tree();
  }
  switch (phase) {
    case "welcome":
      return panel(
        "Welcome to Pocket Panic!",
        img(0, "hero") +
          img(4, "hero") +
          img(1, "hero") +
          "<h3>Meet your adorable new pocket companions!</h3><p>Feed them. Love them. Protect them.</p><p>They’ll be your friends forever!</p>" +
          btn("alert", "Meet my pals!", "green"),
        false,
      );
    case "alert":
      return panel(
        '<span class="red flash">EMERGENCY ALERT</span>',
        `<h3>Unauthorized digital life detected.<br>Containment failure imminent.</h3><p>We created real digital life by accident. Outside the app, even one pal’s unstable energy could start a chain reaction that destroys Earth.</p><p>Emergency deletion protocol initiated.</p><p>They’re trying to break your phone to escape. They just want to live.</p><h3>Do not allow the creatures to escape.</h3>${btn("tutorial", "Protect the phone", "pink")}`,
        false,
      );
    case "failed":
      return panel(
        "<span class=red>CONTAINMENT FAILED</span>",
        "<h3>Humanity has been deleted.</h3><p>Restoring previous backup…</p><p>" +
          r.p.toFixed(2) +
          "% deleted · " +
          fmt(s.bytes) +
          " Bytes saved</p>" +
          btn("ready", "Developer Mode", "green"),
        false,
      );
    case "end":
      return panel(
        "09:41　　 ▮▮▮　▰",
        `<div class=icons><i>✉</i><i>♫</i><i>☀</i><i>✆</i></div><p class=notice>Pocket Panic has been successfully uninstalled.</p><div style="overflow:hidden"><div class=roll><h2>Pocket Panic</h2>Made by Tirannical Games<p>In memory of Bubby</p>${stats()}</div></div>${btn("exit", "Main menu")}${btn("again", "New save", "green")}`,
        false,
        "homeScreen",
      );
  }
  main.innerHTML = `<div class=hud><header><div class=badge id=hp></div><div class=badge id=del></div><div class=badge id=cash></div>${btn("pause", "Ⅱ Pause")}</header><div id=hint></div><div id=peace></div><nav>${phase === "tutorial" ? "" : btn("tree", "Developer Mode", "green") + btn("dex", "Paldex", "blue") + btn("stats", "Statistics")}${phase === "break" ? btn("skip", "Skip Break", "pink") + btn("exit", "Save & Exit") : ""}</nav></div>`;
  hud();
}
function set(id: string, html: string) {
  const el = $(id);
  if (el.dataset.prev !== html) {
    el.innerHTML = html;
    el.dataset.prev = html;
  }
}
function hud() {
  if (!$("hp")) return;
  const r = g.r;
  set(
    "hp",
    "Phone " +
      Math.ceil(r.h) +
      " / " +
      g.max() +
      '<meter max="' +
      g.max() +
      '" value="' +
      Math.ceil(r.h) +
      '"></meter>',
  );
  set(
    "del",
    "Deletion " +
      (Math.floor(r.p * 100) / 100).toFixed(2) +
      '%<meter class=progress max=100 value="' +
      r.p +
      '"></meter>',
  );
  set(
    "cash",
    fmt(g.s.bytes) +
      " B · " +
      r.combo +
      " combo" +
      (r.combo >= 10
        ? " ×" + (1 + (b.combo(r.combo) - 1) * (1 + 0.1 * g.l(33))).toFixed(1)
        : ""),
  );
  const hint =
    phase === "tutorial"
      ? "Tap Bunbun " +
        Math.max(0, r.enemies[0].h) +
        " more times · 1 damage each"
      : r.locked
        ? "Swipe jammed!"
        : r.active >= 180 && phase === "fight"
          ? "Clear the field for a break"
          : r.enemies.some((e) => e.guard)
            ? "Delete the guards first"
            : r.buff
                .map((n, i) => (n ? b.powers[i] + " " + Math.ceil(n) : ""))
                .filter(Boolean)
                .join(" · ");
  set("hint", hint ? "<span>" + hint + "</span>" : "");
  if (phase === "break")
    set(
      "peace",
      'ENJOY THE SCENERY<br><span class="' +
        (r.wait <= 3 ? "flash" : "") +
        '">00:' +
        String(Math.ceil(r.wait)).padStart(2, "0") +
        "</span>",
    );
}
let tx = 0,
  ty = 0,
  zoom = 1,
  moved = false;
const colors = ["#ff929a", "#ffda74", "#75e9ff", "#83ef9e", "#e9a8ff"];
function tree() {
  if (phase === "buy") selected = 0;
  main.innerHTML = `<section class=tree><header>Developer Mode · <span id=balance></span>${btn("minus", "−")}${btn("plus", "+")}${phase === "buy" ? "" : btn("back", phase === "ready" ? "Start run" : "Resume", "green")}${phase === "ready" ? btn("exit", "Save & Exit") : ""}</header><div id=map><div id=nodes></div></div><div id=info></div></section>`;
  const map = $("map"),
    points = new Map<number, Point>();
  zoom = Math.min(1, map.clientWidth / 950);
  tx = 0;
  ty = 0;
  const mid = () => {
    const a = [...points.values()];
    return {
      x: (a[0].x + (a[1]?.x ?? a[0].x)) / 2,
      y: (a[0].y + (a[1]?.y ?? a[0].y)) / 2,
      d: a[1] ? dist(a[0], a[1]) : 0,
    };
  };
  map.onpointerdown = (e) => {
    if (!points.size) moved = false;
    points.set(e.pointerId, e);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  map.onpointermove = (e) => {
    const old = points.get(e.pointerId);
    if (!old) return;
    if (!moved && dist(e, old) < 4) return;
    moved = true;
    const p = mid();
    points.set(e.pointerId, e);
    const a = mid();
    tx += a.x - p.x;
    ty += a.y - p.y;
    transform(p.d ? a.d / p.d : 1);
  };
  map.onpointerup = map.onpointercancel = (e) => {
    points.delete(e.pointerId);
    setTimeout(() => (moved = false), 80);
  };
  map.onwheel = (e) => {
    e.preventDefault();
    transform(e.deltaY > 0 ? 0.88 : 1.12);
  };
  nodes();
}
function transform(f: number) {
  const map = $("map"),
    z = Math.max(0.38, Math.min(1.6, zoom * f));
  tx = Math.min(
    0,
    Math.max(
      Math.min(0, map.clientWidth - 950 * z),
      ((tx - map.clientWidth / 2) * z) / zoom + map.clientWidth / 2,
    ),
  );
  ty = Math.min(
    0,
    Math.max(
      Math.min(0, map.clientHeight - 980 * z),
      ((ty - map.clientHeight / 2) * z) / zoom + map.clientHeight / 2,
    ),
  );
  zoom = z;
  $("nodes").style.transform =
    "translate(" + tx + "px," + ty + "px) scale(" + z + ")";
}
function nodes() {
  const s = g.s;
  const xy = b.skills.map((_, i) => {
    const j =
      i === 47 ? 2 : i < 10 ? 0 : i < 21 ? 1 : i < 29 ? 2 : i < 37 ? 3 : 4;
    return {
      x: j * 190 + 20,
      y: 46 + 82 * (i === 47 ? 8 : i - [0, 10, 21, 29, 37][j]),
      j,
    };
  });
  let paths = "",
    html = b.branches
      .map(
        (name, j) =>
          `<strong style="left:${190 * j + 8}px;top:10px;color:${colors[j]}">${name}</strong>`,
      )
      .join("");
  b.skills.forEach(([name, , max, , req], i) => {
    const { x, y, j } = xy[i],
      n = s.levels[i];
    for (const k of req) {
      const a = xy[k];
      paths += `<path d="M${a.x + 75} ${a.y + 30} H${x - 9} V${y + 30} H${x + 75}" stroke="${s.levels[k] ? colors[j] : "#9b85ac"}" stroke-width="4" fill="none"/>`;
    }
    html += `<button style="left:${x}px;top:${y}px" class="${n ? (s.off[i] ? "pink" : "green") : req.some((k) => !s.levels[k]) ? "locked" : "blue"} ${selected === i ? "selected" : ""}" data-act="node${i}">${name}<br>${n}/${max} ${s.off[i] ? "OFF" : ""}</button>`;
  });
  $("nodes").innerHTML =
    '<svg width="950" height="980">' + paths + "</svg>" + html;
  transform(1);
  const i = selected,
    [name, , max, desc, req] = b.skills[i],
    n = s.levels[i],
    price = b.cost(i, n),
    locked = req.filter((j) => !s.levels[j]);
  $("balance").textContent = fmt(s.bytes) + " B";
  $("info").innerHTML =
    "<div>" +
    (phase === "buy"
      ? "Bunbun dropped 1 Byte! Buy Strong Finger."
      : name +
        " · " +
        desc +
        "<br>" +
        (locked.length
          ? "Requires " + locked.map((j) => b.skills[j][0]).join(", ")
          : "Rank " + n + " / " + max)) +
    "</div>" +
    btn(
      "buy",
      n === max ? "Max" : "Buy " + fmt(price) + " B",
      "green",
      n === max || price > s.bytes || !!locked.length,
    ) +
    (i >= 37 && i <= 46 && n
      ? btn("toggle", s.off[i] ? "Enable" : "Disable", "pink")
      : "");
}
main.oninput = (e) => {
  const a = e.target as HTMLInputElement;
  Object.assign(g.s.settings, {
    [a.id]: a.type === "range" ? +a.value : a.checked,
  });
  save();
};
main.onclick = (e) => {
  const a = (e.target as HTMLElement).closest("button")?.dataset.act;
  if (!a) return;
  enable();
  beep(740, g.s.settings.sound);

  if (a === "new" || a === "again") {
    if (a === "again") home();
    const n = slots.find((j) => read(j) === null);
    return n ? load(n) : show("slots");
  }
  if (a.startsWith("slot") && a !== "slots") return load(+a.slice(-1));
  if (a.startsWith("confirm")) {
    localStorage.removeItem(key(+a.slice(-1)));
    return show("slots");
  }
  if (a === "back") {
    if (menu === "settings" && slot) return show("pause");
    if (menu.startsWith("pal")) return show("dex");
    if (menu.startsWith("erase")) return show("slots");
    if (!slot) return home();
    if (phase === "ready") {
      g.start();
      reset();
      save();
    }
    return show();
  }
  if (a === "exit") {
    if (save()) home();
    return;
  }
  if (a === "skip") {
    g.resume();
    save();
    return show();
  }
  if (a === "alert" || a === "tutorial" || a === "ready") {
    if (a === "tutorial") g.start(true);
    else g.r.phase = a;
    if (a === "alert") {
      canvas.animate(
        [
          { filter: "invert(1)" },
          { transform: "translate(12px)", filter: "hue-rotate(130deg)" },
          { filter: "invert(1)" },
          { filter: "none" },
        ],
        { duration: 440, easing: "steps(5)" },
      );
      setTimeout(() => beep(120, g.s.settings.sound, 0.5), 80);
    }
    save();
    return show();
  }
  if (a === "minus" || a === "plus") return transform(a === "plus" ? 1.2 : 0.8);
  if (a.startsWith("node")) {
    if (!moved && phase !== "buy") {
      selected = +a.slice(4);
      nodes();
    }
    return;
  }
  if (a === "buy" || a === "toggle") {
    if (a === "toggle") g.s.off[selected] = !g.s.off[selected];
    else g.buy(selected);
    save();
    if (phase !== g.r.phase) return show();
    return nodes();
  }
  show(a);
};
let pinch = false,
  initialSpread = 0;
function spread() {
  const a = [...fingers.values()];
  return a.length === 2 ? dist(a[0], a[1]) : 0;
}
canvas.onpointerdown = (e) => {
  if (menu || portrait) return;
  enable();
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, {
    x: e.x,
    y: e.y,
    start: { x: e.x, y: e.y },
    moved: false,
    last: 0,
  });
  if (fingers.size === 2) {
    initialSpread = spread();
    if (!g.l(13)) pinch = true;
  }
};
canvas.onpointermove = (e) => {
  const a = fingers.get(e.pointerId);
  if (!a) return;
  const d = spread();
  a.x = e.x;
  a.y = e.y;
  if (d && (pinch || Math.abs(spread() - initialSpread) > 5)) {
    pinch = true;
    camera.zoom = Math.max(1, Math.min(2, (camera.zoom * spread()) / d));
  }
  if (dist(a.start, a) > 8) a.moved = true;
  if (fingers.size > 1) return;
  if (
    !pinch &&
    a.moved &&
    g.l(10) &&
    performance.now() - a.last > 175 - 29 * g.l(12)
  ) {
    g.tap(local(e.x, e.y), true);
    a.last = performance.now();
  }
};
canvas.onpointerup = canvas.onpointercancel = (e) => {
  const a = fingers.get(e.pointerId);
  if (
    a &&
    !pinch &&
    (!a.moved || (fingers.size > 1 && !!g.l(13))) &&
    e.type === "pointerup"
  )
    g.tap(local(e.x, e.y));
  fingers.delete(e.pointerId);
  if (!fingers.size) pinch = false;
};
canvas.onwheel = (e) => {
  e.preventDefault();
  if (!menu)
    camera.zoom = Math.min(2, Math.max(1, camera.zoom - e.deltaY * 0.001));
};
canvas.oncontextmenu = (e) => e.preventDefault();
g.event = (a, text, k, e) => {
  effect(g, a, text, k || "", e);
  beep(e ? 960 : k === "hurt" ? 112 : 510, g.s.settings.sound);
};
let last = performance.now(),
  auto = 0,
  ui = 0;
function frame(now: number) {
  const dt = Math.min(0.08, (now - last) / 1000);
  last = now;
  portrait = innerHeight > innerWidth;
  if (!document.hidden && !portrait) {
    if (slot) {
      if (phase === g.r.phase) g.tick(dt, !!menu);
      if (g.r.phase !== phase) {
        save();
        show();
      }
      if ((auto += dt) > 4) {
        save();
        auto = 0;
      }
      if ((ui += dt) > 0.08) {
        hud();
        ui = 0;
      }
    }
    draw(g, !slot, dt);
    if (!["alert", "bear", "end", "failed"].includes(phase))
      music(
        g.s.settings.music,
        !slot || phase === "welcome" || (phase === "break" && g.r.wait > 5),
      );
  }
  requestAnimationFrame(frame);
}
document.onvisibilitychange = () => {
  last = performance.now();
  fingers.clear();
  pinch = false;
  if (document.hidden) save();
};
window.onpagehide = save;
home();
requestAnimationFrame(frame);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  void navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
