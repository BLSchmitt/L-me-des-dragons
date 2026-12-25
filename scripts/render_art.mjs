#!/usr/bin/env node
// Peint les illustrations du jeu : des dessins en calques (art/packs/<paquet>) vers des images WebP
// (assets/art/<paquet>/…), puis écrit le registre src/art/images.ts.
//
//   node scripts/render_art.mjs                       tout peindre
//   node scripts/render_art.mjs papier songe          ces paquets seulement
//   node scripts/render_art.mjs papier --only=heroes/pierre,foes
//   node scripts/render_art.mjs papier --only=heroes/pierre --sheet=/chemin/planche.png
//        planche de contrôle (grande vue + petites pastilles rondes) ; rien n'est écrit dans assets/
//   node scripts/render_art.mjs --registry            réécrit seulement src/art/images.ts
//   node scripts/render_art.mjs --check               vérifie qu'aucune illustration ne manque
//
// Aucune dépendance : Google Chrome (sans fenêtre) dessine le SVG. CHROME=/chemin pour un autre navigateur.
// Le format des paquets est décrit dans art/README.md.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { BANDS, FAMILIES, HERO_SKINS, HERO_STATES, PACK_IDS, TIERS, VETERAN_STATES, SUBJECTS } from "../art/subjects.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "assets", "art");
const REGISTRY = join(ROOT, "src", "art", "images.ts");
const CHROMES = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

// ---------------------------------------------------------------------------------------------------
// Liste des images d'un paquet
// ---------------------------------------------------------------------------------------------------

/** Tailles : dessin (unités du SVG) → image écrite (pixels), qualité WebP. */
const SIZES = {
  portrait: { draw: [512, 512], out: [384, 384], quality: 82 },
  // Une marge autour du dessin : un marteau ou un étendard qui dépasse n'est pas tranché par le bord de l'image.
  cutout: { draw: [512, 512], margin: 64, out: [480, 480], quality: 82 },
  troopCutout: { draw: [512, 512], out: [384, 384], quality: 82 },
  foe: { draw: [640, 640], out: [480, 480], quality: 82 },
  scene: { draw: [960, 540], out: [960, 540], quality: 80 },
  frame: { draw: [512, 512], out: [320, 320], quality: 88 },
  backdrop: { draw: [720, 1440], out: [720, 1440], quality: 78 },
};

/** Toutes les images attendues d'un paquet : { key, family, subject, size, draw(pack) → calques }. */
function jobsOf(pack) {
  const jobs = [];
  const add = (key, family, subject, size, draw) => jobs.push({ key, family, subject, size, draw });
  const hero = (id, opts) => (p) => call(p.heroes?.[id], opts, `heroes.${id}`);
  const withoutBack = (draw) => (p) => draw(p)?.filter((layer) => layer.id !== "fond");
  const popOut = (draw) => (p) => {
    const layers = withoutBack(draw)(p);
    return layers && [{ id: "sortie", ...outOfFrame(layers) }];
  };
  for (const id of SUBJECTS.heroes) {
    for (const skin of HERO_SKINS[id] ?? ["base"]) {
      const name = skin === "base" ? id : `${id}.${skin}`;
      for (const state of HERO_STATES) add(`heroes/${name}.${state.id}`, "heroes", id, "portrait", hero(id, { skin, ...state }));
      add(`heroes/${name}.detoure`, "heroes", id, "cutout", popOut(hero(id, { skin, ...HERO_STATES[0] })));
    }
  }
  for (const id of SUBJECTS.veterans) {
    for (const state of VETERAN_STATES) add(`heroes/${id}.${state.id}`, "veterans", id, "portrait", hero(id, { skin: "base", ...state }));
    add(`heroes/${id}.detoure`, "veterans", id, "cutout", popOut(hero(id, { skin: "base", ...VETERAN_STATES[0] })));
  }
  for (const id of SUBJECTS.troops) {
    const draw = (p) => call(p.troops?.[id], {}, `troops.${id}`);
    add(`troops/${id}`, "troops", id, "portrait", draw);
    add(`troops/${id}.detoure`, "troops", id, "troopCutout", withoutBack(draw));
  }
  for (const id of SUBJECTS.foes) add(`foes/${id}`, "foes", id, "foe", (p) => call(p.foes?.[id], {}, `foes.${id}`));
  for (const id of SUBJECTS.scenes) add(`scenes/${id}`, "scenes", id, "scene", (p) => call(p.scenes?.[id], {}, `scenes.${id}`));
  for (const tier of TIERS) for (const band of BANDS) add(`frames/${tier}.${band}`, "frames", tier, "frame", (p) => call(p.frame, { band, tier }, "frame"));
  add("backdrop/fond", "backdrop", "fond", "backdrop", (p) => call(p.backdrop, {}, "backdrop"));
  return jobs.map((job) => ({ ...job, pack }));
}

/**
 * Le héros qui « sort du cadre » : en bas, il est découpé par le rond ; en haut, il dépasse librement et se
 * fond avant les bords. Mêmes mesures que src/components/HeroCutout.tsx (cadre de 441 unités, centre 256 × 296).
 */
function outOfFrame(layers) {
  const ramp = (id, dir, stops) =>
    `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" ${dir}>${stops.map(([at, c, o]) => `<stop offset="${at}" stop-color="${c}" stop-opacity="${o}"/>`).join("")}</linearGradient>`;
  const box = 'x="-64" y="-64" width="640" height="640"';
  return {
    defs:
      layers.map((l) => l.defs ?? "").join("") +
      ramp("sortie-bas", 'x1="0" y1="130" x2="0" y2="216"', [[0, "#fff", 1], [1, "#fff", 0]]) +
      ramp("sortie-haut", 'x1="0" y1="-56" x2="0" y2="4"', [[0, "#000", 1], [1, "#000", 0]]) +
      ramp("sortie-gauche", 'x1="-52" y1="0" x2="8" y2="0"', [[0, "#000", 1], [1, "#000", 0]]) +
      ramp("sortie-droite", 'x1="564" y1="0" x2="504" y2="0"', [[0, "#000", 1], [1, "#000", 0]]) +
      `<mask id="sortie" maskUnits="userSpaceOnUse" ${box}>` +
      ["bas", "haut", "gauche", "droite"].map((side) => `<rect ${box} fill="url(#sortie-${side})"/>`).join("") +
      '<circle cx="256" cy="296" r="207.5" fill="#fff"/></mask>',
    svg: `<g mask="url(#sortie)">${layers.map((l) => `<g data-calque="${l.id}">${l.svg}</g>`).join("")}</g>`,
  };
}

function call(fn, opts, label) {
  if (typeof fn !== "function") return undefined;
  const layers = fn(opts);
  if (!Array.isArray(layers) || layers.some((l) => typeof l?.id !== "string" || typeof l?.svg !== "string")) {
    throw new Error(`${label} : attendu une liste de calques { id, svg, defs? }`);
  }
  return layers;
}

function svgOf(layers, { draw: [w, h], margin = 0 }, [outW, outH]) {
  const defs = layers.map((l) => l.defs ?? "").join("");
  const body = layers.map((l) => `<g data-calque="${l.id}">${l.svg}</g>`).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${outW}" height="${outH}" viewBox="${-margin} ${-margin} ${w + 2 * margin} ${h + 2 * margin}"><defs>${defs}</defs>${body}</svg>`;
}

// ---------------------------------------------------------------------------------------------------
// Chrome sans fenêtre, piloté par son protocole de débogage
// ---------------------------------------------------------------------------------------------------

async function openChrome() {
  const binary = CHROMES.find((path) => existsSync(path));
  if (!binary) throw new Error("Google Chrome est introuvable (variable CHROME pour donner son chemin).");
  const profile = mkdtempSync(join(tmpdir(), "lmd-art-"));
  const child = spawn(
    binary,
    ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--force-color-profile=srgb", "about:blank"],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
  const url = await new Promise((resolve, reject) => {
    let log = "";
    const timer = setTimeout(() => reject(new Error(`Chrome ne répond pas.\n${log}`)), 20000);
    child.stderr.on("data", (chunk) => {
      log += chunk;
      const found = /DevTools listening on (ws:\/\/\S+)/.exec(log);
      if (found) {
        clearTimeout(timer);
        resolve(found[1]);
      }
    });
    child.on("exit", (code) => reject(new Error(`Chrome s'est arrêté (${code}).\n${log}`)));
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
      const id = seq;
      setTimeout(() => waiting.delete(id) && reject(new Error(`Chrome n'a pas répondu à ${method}.`)), 30000).unref();
      socket.send(JSON.stringify({ id, method, params, sessionId }));
    });
  const newPage = async () => {
    // Une fenêtre par page : Chrome ne redessine pas un onglet caché, et la photo n'arriverait jamais.
    const { targetId } = await send("Target.createTarget", { url: "about:blank", newWindow: true });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    const page = (method, params) => send(method, params, sessionId);
    await page("Page.enable");
    const { frameTree } = await page("Page.getFrameTree");
    return {
      /** Photographie un document HTML, fond transparent. */
      async shoot(html, width, height, { format = "webp", quality = 85 } = {}) {
        await page("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
        await page("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
        await page("Page.setDocumentContent", { frameId: frameTree.frame.id, html });
        const shot = await page("Page.captureScreenshot", {
          format,
          ...(format === "png" ? {} : { quality }),
          clip: { x: 0, y: 0, width, height, scale: 1 },
          captureBeyondViewport: true,
        });
        return Buffer.from(shot.data, "base64");
      },
    };
  };
  const close = async () => {
    await send("Browser.close").catch(() => undefined);
    await new Promise((resolve) => {
      if (child.exitCode !== null) resolve();
      else {
        child.on("exit", resolve);
        setTimeout(() => {
          child.kill("SIGKILL");
          resolve();
        }, 3000);
      }
    });
    rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  };
  return { newPage, close };
}

const pageOf = (svg) => `<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block}</style>${svg}`;

// ---------------------------------------------------------------------------------------------------
// Planche de contrôle
// ---------------------------------------------------------------------------------------------------

/** Une vignette : l'illustration, puis ses pastilles rondes de 64 et 40 px pour juger de la lisibilité. */
function cellOf(job, layers) {
  const spec = SIZES[job.size];
  const round = job.size === "portrait";
  const big = job.size === "scene" ? [480, 270] : job.size === "backdrop" ? [240, 480] : [240, 240];
  const svg = (w, h) => scoped(svgOf(layers, spec, [w, h]));
  const small = round
    ? [64, 40].map((s) => `<span style="width:${s}px;height:${s}px;border-radius:50%;overflow:hidden;display:inline-block;margin-right:8px">${svg(s, s)}</span>`).join("")
    : job.size === "frame" || job.size === "foe" || job.size.toLowerCase().endsWith("cutout")
      ? `<span style="display:inline-block">${svg(64, 64)}</span>`
      : "";
  return `<figure style="margin:0"><div style="width:${big[0]}px;height:${big[1]}px">${svg(...big)}</div><div style="height:68px;padding-top:4px">${small}</div><figcaption>${job.key}</figcaption></figure>`;
}

let scopeSeq = 0;
/** Plusieurs SVG dans une même page : les identifiants des dégradés et filtres doivent rester propres à chacun. */
function scoped(svg) {
  scopeSeq += 1;
  const suffix = `_s${scopeSeq}`;
  return svg.replace(/\bid="([^"]+)"/g, `id="$1${suffix}"`).replace(/url\(#([^)]+)\)/g, `url(#$1${suffix})`).replace(/href="#([^"]+)"/g, `href="#$1${suffix}"`);
}

async function writeSheet(jobs, packs, path) {
  const cells = [];
  for (const job of jobs) {
    const layers = job.draw(packs[job.pack]);
    if (layers) cells.push({ job, html: cellOf(job, layers) });
  }
  if (cells.length === 0) throw new Error("Rien à mettre sur la planche.");
  const wide = cells.some((c) => c.job.size === "scene");
  const columns = Math.min(cells.length, wide ? 2 : 5);
  const cellW = wide ? 480 : 240;
  const width = columns * (cellW + 16) + 16;
  const rows = [];
  for (let i = 0; i < cells.length; i += columns) rows.push(cells.slice(i, i + columns));
  const rowH = (row) => Math.max(...row.map((c) => (c.job.size === "scene" ? 270 : c.job.size === "backdrop" ? 480 : 240))) + 68 + 4 + 22 + 16;
  const height = rows.reduce((sum, row) => sum + rowH(row), 16);
  const html = `<!doctype html><style>html,body{margin:0;background:#3b4a63;color:#fff;font:12px sans-serif}svg{display:block}.row{display:flex;gap:16px;padding:16px 0 0 16px}</style>${rows
    .map((row) => `<div class="row" style="height:${rowH(row) - 16}px">${row.map((c) => c.html).join("")}</div>`)
    .join("")}`;
  const chrome = await openChrome();
  try {
    const page = await chrome.newPage();
    writeFileSync(path, await page.shoot(html, width, height, { format: "png" }));
  } finally {
    await chrome.close();
  }
  console.log(`${cells.length} dessins sur ${path} (${width} × ${height})`);
}

// ---------------------------------------------------------------------------------------------------
// Registre
// ---------------------------------------------------------------------------------------------------

const allFiles = (dir) =>
  existsSync(dir)
    ? readdirSync(dir)
        .sort()
        .flatMap((name) => (statSync(join(dir, name)).isDirectory() ? allFiles(join(dir, name)) : [join(dir, name)]))
    : [];

function writeRegistry() {
  const lines = [
    "// ÉCRIT PAR scripts/render_art.mjs — ne pas modifier à la main.",
    "// Toutes les illustrations, par paquet : « heroes/pierre.sain » → image.",
    "// require() statiques : Metro doit pouvoir les résoudre à la compilation.",
    'import type { ImageSourcePropType } from "react-native";',
    "",
    'import type { PackId } from "./catalog";',
    "",
    "export const ART_IMAGES: Readonly<Record<PackId, Readonly<Record<string, ImageSourcePropType>>>> = {",
  ];
  let count = 0;
  for (const pack of PACK_IDS) {
    lines.push(`  ${pack}: {`);
    for (const file of allFiles(join(OUT, pack)).filter((f) => f.endsWith(".webp"))) {
      const key = relative(join(OUT, pack), file).replace(/\.webp$/, "").split("\\").join("/");
      lines.push(`    "${key}": require("../../assets/art/${pack}/${key}.webp"),`);
      count += 1;
    }
    lines.push("  },");
  }
  lines.push("};", "");
  mkdirSync(dirname(REGISTRY), { recursive: true });
  writeFileSync(REGISTRY, lines.join("\n"));
  console.log(`${count} images dans ${relative(ROOT, REGISTRY)}`);
}

// ---------------------------------------------------------------------------------------------------
// Commande
// ---------------------------------------------------------------------------------------------------

const args = process.argv.slice(2);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const unknown = args.find((a) => a.startsWith("--") && !/^--(registry|check|(only|sheet)=.+)$/.test(a));
// Sans ce refus, une option mal écrite repeindrait tous les paquets.
if (unknown) throw new Error(`Option inconnue : ${unknown} (--check, --registry, --only=, --sheet=)`);
const wanted = args.filter((a) => !a.startsWith("--"));
for (const id of wanted) if (!PACK_IDS.includes(id)) throw new Error(`Paquet inconnu : ${id} (${PACK_IDS.join(", ")})`);
const packIds = wanted.length > 0 ? wanted : PACK_IDS;
const only = option("only")?.split(",").filter(Boolean);
if (only) for (const o of only) if (!FAMILIES.includes(o.split("/")[0])) throw new Error(`Famille inconnue : ${o} (${FAMILIES.join(", ")})`);
const matches = (job) =>
  !only || only.some((o) => job.family === o || job.key === o || job.key.startsWith(`${o}.`) || `${job.family}/${job.subject}` === o);

async function main() {
  if (args.includes("--registry")) return writeRegistry();
  const packs = {};
  for (const id of packIds) {
    const entry = join(ROOT, "art", "packs", id, "index.mjs");
    if (!existsSync(entry)) {
      console.log(`${id} : pas encore dessiné`);
      continue;
    }
    packs[id] = (await import(pathToFileURL(entry).href)).default;
  }
  const jobs = Object.keys(packs).flatMap(jobsOf).filter(matches);
  const missing = jobs.filter((job) => !job.draw(packs[job.pack]));

  if (args.includes("--check")) {
    const unwritten = jobs.filter((job) => !existsSync(join(OUT, job.pack, `${job.key}.webp`)));
    for (const job of missing) console.log(`pas de dessin : ${job.pack}/${job.key}`);
    for (const job of unwritten) console.log(`pas d'image  : ${job.pack}/${job.key}`);
    console.log(`${jobs.length} attendues, ${missing.length} sans dessin, ${unwritten.length} sans image`);
    process.exitCode = missing.length + unwritten.length > 0 ? 1 : 0;
    return;
  }
  const sheet = option("sheet");
  if (sheet) return writeSheet(jobs, packs, sheet);

  const todo = jobs.filter((job) => !missing.includes(job));
  const chrome = await openChrome();
  let bytes = 0;
  try {
    const queue = [...todo];
    const worker = async () => {
      const page = await chrome.newPage();
      for (let job = queue.shift(); job; job = queue.shift()) {
        const spec = SIZES[job.size];
        const image = await page.shoot(pageOf(svgOf(job.draw(packs[job.pack]), spec, spec.out)), spec.out[0], spec.out[1], { quality: spec.quality });
        const path = join(OUT, job.pack, `${job.key}.webp`);
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, image);
        bytes += image.length;
      }
    };
    await Promise.all(Array.from({ length: 4 }, worker));
  } finally {
    await chrome.close();
  }
  console.log(`${todo.length} images peintes (${Math.round(bytes / 1024)} Ko)${missing.length > 0 ? `, ${missing.length} pas encore dessinées` : ""}`);
  writeRegistry();
}

await main();
