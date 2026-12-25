#!/usr/bin/env node
// Dessine les petites images de l'interface : rouages, nuage, dragon qui passe, montre à gousset.
//
//   node scripts/make_decor.mjs                    écrit assets/decor/*.webp
//   node scripts/make_decor.mjs --only=dragon      seulement celles dont le nom contient « dragon »
//   node scripts/make_decor.mjs --sheet=/x.png     planche de contrôle ; rien n'est écrit dans assets/
//
// Aucune dépendance : Google Chrome (sans fenêtre) dessine le SVG. CHROME=/chemin pour un autre navigateur.
// Tout est déterministe. Les couleurs de laiton et d'encre sont celles de src/theme.ts.
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { lame, ruban } from "../art/packs/papier/style.mjs";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "decor");
const CHROMES = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

// ---------- Palette (src/theme.ts) ----------
const BRASS = { light: "#FFE9BE", pale: "#FFD88C", mid: "#EDB458", deep: "#C08E48", shade: "#8A6233" };
const INK = { deep: "#1A1F4B", mid: "#242B60", dial: "#2B3370", tick: "#8C97D8" };

// ---------- Tracés ----------
const n = (v) => String(Math.round(v * 100) / 100);
const at = (cx, cy, r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
const circle = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;

/** Contour denté : `teeth` dents entre le rayon de pied et le rayon de tête, aux flancs légèrement inclinés. */
function toothed(cx, cy, root, tip, teeth) {
  const step = 360 / teeth;
  const points = [];
  for (let i = 0; i < teeth; i += 1) {
    const a = i * step;
    points.push([root, a - step * 0.3], [tip, a - step * 0.17], [tip, a + step * 0.17], [root, a + step * 0.3]);
  }
  return `M${points.map(([r, a]) => at(cx, cy, r, a).map(n).join(" ")).join("L")}Z`;
}

/** Bras courbes d'une roue de montre : `arms` lames qui vont du moyeu à la jante. */
function arms(cx, cy, from, to, count, width, bend) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i * 360) / count;
    const [x1, y1] = at(cx, cy, from, a - width);
    const [x2, y2] = at(cx, cy, to, a + bend - width * 0.45);
    const [x3, y3] = at(cx, cy, to, a + bend + width * 0.45);
    const [x4, y4] = at(cx, cy, from, a + width);
    const [m1x, m1y] = at(cx, cy, (from + to) / 2, a + bend * 0.2 - width * 0.4);
    const [m2x, m2y] = at(cx, cy, (from + to) / 2, a + bend * 0.2 + width * 0.6);
    return `M${n(x1)} ${n(y1)}Q${n(m1x)} ${n(m1y)} ${n(x2)} ${n(y2)}L${n(x3)} ${n(y3)}Q${n(m2x)} ${n(m2y)} ${n(x4)} ${n(y4)}Z`;
  }).join("");
}

const linear = (id, stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
const radial = (id, stops, extra = "") =>
  `<radialGradient id="${id}" ${extra}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</radialGradient>`;

/** Roue de montre : dents fines, jante creusée, bras courbes, moyeu à rubis. */
function wheel(size, { teeth, depth, rim, count, bend }) {
  const c = size / 2;
  const tip = c - 3;
  const root = tip - depth;
  const inner = root - rim;
  const hub = size * 0.095;
  return {
    size: [size, size],
    // Du laiton à l'ombre : la roue se voit par sa teinte, pas par sa clarté, et le texte posé dessus reste lisible.
    defs: linear("g", [[0, "#D79F4E"], [0.5, "#B98440"], [1, BRASS.shade]], 1, 1),
    svg:
      `<path fill="url(#g)" fill-rule="evenodd" d="${toothed(c, c, root, tip, teeth)}${circle(c, c, inner)}"/>` +
      `<path fill="none" stroke="${INK.deep}" stroke-opacity=".45" stroke-width="${n(size * 0.006)}" d="${circle(c, c, root - rim * 0.32)}${circle(c, c, root - rim * 0.62)}"/>` +
      `<path fill="url(#g)" d="${arms(c, c, hub * 0.9, inner + 1, count, 13, bend)}"/>` +
      `<path fill="url(#g)" fill-rule="evenodd" d="${circle(c, c, hub)}${circle(c, c, hub * 0.38)}"/>` +
      `<path fill="none" stroke="${INK.deep}" stroke-opacity=".45" stroke-width="${n(size * 0.006)}" d="${circle(c, c, hub * 0.7)}"/>`,
  };
}

// ---------- Dragon ----------
/** Il vole vers la gauche. Le corps et les deux ailes ont le même cadre : l'aile bat autour de son épaule. */
const DRAGON = [400, 300];
const dragon = (d, color) => ({ size: DRAGON, svg: `<g transform="translate(196 168)"><path fill="${color}" d="${d}"/></g>` });
const BODY =
  ruban([[-124, -50], [-104, -47], [-82, -26], [-46, -2], [0, 6], [44, 0], [86, 10], [124, 28], [158, 20], [176, -6]], [13, 15, 20, 33, 40, 30, 18, 12, 7, 4]) +
  "M-114 -60C-124 -68 -138 -64 -152 -54L-164 -48C-164 -43 -158 -42 -150 -42C-140 -38 -126 -40 -114 -43Z" +
  lame(-120, -60, -92, -78, 8, 3) + lame(-114, -56, -88, -64, 7, 2) +
  [[-94, -38, -86, -54], [-74, -18, -62, -34], [22, -10, 36, -24], [56, -8, 70, -20], [90, 4, 102, -8]].map((c) => lame(...c, 12, 0)).join("") +
  "M-40 8L-52 34L-36 28L-28 40L-18 12ZM48 8L44 34L58 26L68 36L66 10ZM174 -2L184 -26L198 -8L186 8Z";
const WING = "M-34 0C-38 -40 -20 -78 8 -100L4 -112L18 -106C52 -128 92 -136 128 -130C112 -120 104 -106 108 -90C92 -90 82 -78 84 -62C66 -62 56 -48 58 -32C38 -34 22 -22 14 4Z";
const FAR_WING = "M-40 0C-62 -40 -66 -80 -52 -110L-58 -122L-44 -118C-26 -138 0 -152 28 -154C16 -142 12 -128 18 -114C2 -112 -6 -100 -2 -84C-14 -78 -20 -60 -14 0Z";

// ---------- Montre à gousset ----------
/** Cadre 288 × 336 : le boîtier rond (rayon 132, centre 144;192), et au-dessus la couronne et l'anneau. */
const WATCH = [288, 336];
const [WX, WY, WR] = [144, 192, 132];
const ticks = Array.from({ length: 60 }, (_, i) => {
  const major = i % 5 === 0;
  const [x1, y1] = at(WX, WY, 104, i * 6);
  const [x2, y2] = at(WX, WY, major ? 90 : 99, i * 6);
  return `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke="${major ? BRASS.pale : INK.tick}" stroke-width="${major ? 5 : 2}" stroke-linecap="round" opacity="${major ? 0.95 : 0.6}"/>`;
}).join("");

const IMAGES = {
  /** Deux roues qui s'engrènent (40 et 20 dents, même module) ; cinq bras chacune : un cinquième de tour boucle. */
  rouage: { ...wheel(512, { teeth: 40, depth: 22, rim: 34, count: 5, bend: 26 }), out: [512, 512], quality: 80 },
  rouage_petit: { ...wheel(256, { teeth: 20, depth: 21, rim: 20, count: 5, bend: 26 }), out: [256, 256], quality: 80 },
  nuage: {
    size: [560, 240],
    out: [420, 180],
    quality: 60,
    defs: `<filter id="b" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="13"/></filter><linearGradient id="n" gradientUnits="userSpaceOnUse" x1="0" y1="30" x2="0" y2="196"><stop offset="0" stop-color="#D3AFD6"/><stop offset="1" stop-color="#D3AFD6" stop-opacity=".45"/></linearGradient>`,
    svg: `<g filter="url(#b)" fill="url(#n)"><circle cx="170" cy="128" r="56"/><circle cx="262" cy="104" r="74"/><circle cx="352" cy="124" r="58"/><circle cx="424" cy="146" r="38"/><circle cx="110" cy="152" r="36"/><rect x="60" y="136" width="440" height="56" rx="28"/></g>`,
  },
  dragon_corps: { ...dragon(BODY, INK.deep), out: DRAGON, quality: 80 },
  dragon_aile: { ...dragon(WING, "#222A63"), out: DRAGON, quality: 80 },
  dragon_aile_loin: { ...dragon(FAR_WING, "#141840"), out: DRAGON, quality: 80 },
  /** Une ombre ronde et douce : elle éteint la lune ou l'horloge d'un fond, juste là où il est trop clair. */
  ombre: {
    size: [256, 256],
    out: [128, 128],
    quality: 90,
    defs: radial("o", [[0, INK.mid, 1], [0.5, INK.mid, 0.86], [0.75, INK.mid, 0.4], [1, INK.mid, 0]]),
    svg: `<rect width="256" height="256" fill="url(#o)"/>`,
  },
  montre: {
    size: WATCH,
    out: WATCH,
    quality: 88,
    defs: linear("m", [[0, BRASS.light], [0.35, BRASS.mid], [0.7, BRASS.deep], [1, BRASS.pale]], 1, 1) + radial("d", [[0, "#3A448C"], [0.75, INK.dial], [1, INK.deep]]),
    svg:
      // L'anneau, la couronne crantée, le col.
      `<path fill="none" stroke="url(#m)" stroke-width="11" d="${circle(WX, 30, 23)}"/>` +
      `<rect x="${WX - 21}" y="40" width="42" height="22" rx="6" fill="url(#m)"/>` +
      [-13, -4.5, 4.5, 13].map((dx) => `<path d="M${WX + dx} 43V59" stroke="${BRASS.shade}" stroke-width="3" opacity=".8"/>`).join("") +
      `<rect x="${WX - 12}" y="58" width="24" height="10" fill="${BRASS.deep}"/>` +
      `<path fill="url(#m)" d="${circle(WX, WY, WR)}"/><path fill="none" stroke="${BRASS.shade}" stroke-width="3" d="${circle(WX, WY, 119)}"/>` +
      `<path fill="url(#d)" d="${circle(WX, WY, 114)}"/>`,
  },
  /** Posé sur le remplissage : graduations, filet du verre. */
  montre_graduations: {
    size: WATCH,
    out: WATCH,
    quality: 88,
    defs: linear("v", [[0, "#FFFFFF", 0.34], [0.55, "#FFFFFF", 0]]),
    svg: `${ticks}<path fill="none" stroke="${BRASS.shade}" stroke-width="3" d="${circle(WX, WY, 113)}"/><path fill="url(#v)" d="M58 150A96 96 0 0 1 196 108A150 150 0 0 0 58 150Z"/>`,
  },
  /** L'aiguille, seule, à midi : elle tourne autour du centre du cadran. */
  montre_aiguille: {
    size: WATCH,
    out: WATCH,
    quality: 88,
    svg:
      `<path fill="${BRASS.light}" stroke="${BRASS.shade}" stroke-width="2" stroke-linejoin="round" fill-rule="evenodd" d="M${WX} ${WY - 96}L${WX + 7} ${WY - 62}L${WX + 4} ${WY - 44}${""}L${WX + 5} ${WY + 26}H${WX - 5}L${WX - 4} ${WY - 44}L${WX - 7} ${WY - 62}Z"/>` +
      `<circle cx="${WX}" cy="${WY - 38}" r="10" fill="none" stroke="${BRASS.light}" stroke-width="5"/>` +
      `<circle cx="${WX}" cy="${WY}" r="12" fill="${BRASS.pale}" stroke="${BRASS.shade}" stroke-width="2"/><circle cx="${WX}" cy="${WY}" r="4.5" fill="${BRASS.shade}"/>`,
  },
};

const svgOf = ({ size: [w, h], defs = "", svg }, [outW, outH]) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${outW}" height="${outH}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${svg}</svg>`;

// ---------- Chrome ----------
async function withChrome(work) {
  const binary = CHROMES.find((path) => existsSync(path));
  if (!binary) throw new Error("Google Chrome est introuvable (variable CHROME pour donner son chemin).");
  const profile = mkdtempSync(join(tmpdir(), "lmd-decor-"));
  const child = spawn(binary, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--force-color-profile=srgb", "about:blank"], {
    stdio: ["ignore", "ignore", "pipe"],
  });
  const ended = new Promise((resolve) => child.on("exit", resolve));
  try {
    const url = await new Promise((resolve, reject) => {
      let log = "";
      setTimeout(() => reject(new Error(`Chrome ne répond pas.\n${log}`)), 20000).unref();
      child.stderr.on("data", (chunk) => {
        log += chunk;
        const found = /DevTools listening on (ws:\/\/\S+)/.exec(log);
        if (found) resolve(found[1]);
      });
    });
    const socket = new WebSocket(url);
    await new Promise((resolve, reject) => {
      socket.onopen = resolve;
      socket.onerror = () => reject(new Error("Connexion à Chrome impossible."));
    });
    let seq = 0;
    const waiting = new Map();
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      const pending = waiting.get(message.id);
      if (!pending) return;
      waiting.delete(message.id);
      if (message.error) pending.reject(new Error(message.error.message));
      else pending.resolve(message.result);
    };
    const send = (method, params = {}, sessionId) =>
      new Promise((resolve, reject) => {
        seq += 1;
        waiting.set(seq, { resolve, reject });
        socket.send(JSON.stringify({ id: seq, method, params, sessionId }));
      });
    const { targetId } = await send("Target.createTarget", { url: "about:blank", newWindow: true });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    const page = (method, params) => send(method, params, sessionId);
    await page("Page.enable");
    const { frameTree } = await page("Page.getFrameTree");
    const shoot = async (body, width, height, format, quality, background = "transparent") => {
      await page("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
      await page("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
      await page("Page.setDocumentContent", {
        frameId: frameTree.frame.id,
        html: `<!doctype html><style>html,body{margin:0;background:${background}}svg{display:block}</style>${body}`,
      });
      const shot = await page("Page.captureScreenshot", { format, ...(format === "png" ? {} : { quality }), clip: { x: 0, y: 0, width, height, scale: 1 }, captureBeyondViewport: true });
      return Buffer.from(shot.data, "base64");
    };
    await work(shoot);
    await send("Browser.close").catch(() => undefined);
  } finally {
    setTimeout(() => child.kill("SIGKILL"), 2000).unref();
    await ended;
    rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  }
}

// ---------- Commande ----------
const args = process.argv.slice(2);
const option = (name) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
const chosen = Object.entries(IMAGES).filter(([name]) => name.includes(option("only") ?? ""));
const sheet = option("sheet");

await withChrome(async (shoot) => {
  if (sheet !== undefined) {
    const cells = chosen.map(([, image], i) => svgOf(image, image.out.map((side) => side / 1.4)).replace(/\bid="(\w+)"/g, `id="$1${i}"`).replace(/url\(#(\w+)\)/g, `url(#$1${i})`));
    writeFileSync(sheet, await shoot(`<div style="display:flex;flex-wrap:wrap;gap:16px;padding:16px">${cells.join("")}</div>`, 1240, 900, "png", 100, "#4a5aa0"));
    console.log(sheet);
    return;
  }
  mkdirSync(OUT, { recursive: true });
  for (const [name, image] of chosen) {
    const path = join(OUT, `${name}.webp`);
    writeFileSync(path, await shoot(svgOf(image, image.out), ...image.out, "webp", image.quality));
    console.log(`${name}.webp`, `${image.out.join(" × ")}`, `${Math.round(statSync(path).size / 102.4) / 10} Ko`);
  }
});
