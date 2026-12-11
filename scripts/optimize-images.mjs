/**
 * Builds every picture slot of the site in /public/images from the source
 * artwork in /artwork.
 *
 * For each slot it looks for <slot>.png|jpg|jpeg|webp anywhere inside
 * /artwork (sub-folders are fine; see artwork/IMAGE-PROMPTS.md for what each
 * slot should show). When that file is missing it falls back to one of the
 * inspiration pictures in artwork/inspiration, so the site always has
 * something to show. Keep file and folder names lowercase-with-dashes.
 *
 * Every output is cropped to its slot's shape around a focus point, capped in
 * size and saved as WebP. Run again after adding or replacing a picture:
 *
 *   node scripts/optimize-images.mjs
 */
import sharp from "sharp";
import { mkdir, readdir, readFile, unlink, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "artwork");
const out = path.resolve(import.meta.dirname, "..", "public", "images");

/* Inspiration pictures used until real artwork exists. `keep` trims the logo band at the bottom. */
const ph = {
  valley: { file: "inspiration/valley-sylph.png", keep: 0.775 },
  forest: { file: "inspiration/forest-river.png", keep: 0.77 },
  grove: { file: "inspiration/grove-guardians.png", keep: 0.78 },
  wild: { file: "inspiration/wild-spirits.png", keep: 0.775 },
  night: { file: "inspiration/night-forest.png", keep: 0.9 },
  air: { file: "inspiration/air-sylph.jpg", keep: 1 },
};

/* slot: [output width, output height, fallback picture, focus x 0–1, focus y 0–1] */
const slots = {
  "hero-day": [2560, 1440, "valley", 0.5, 0.4],
  "hero-day-tall": [1080, 1920, "valley", 0.5, 0.4],
  "hero-night": [2560, 1440, "night", 0.5, 0.5],
  "hero-night-tall": [1080, 1920, "night", 0.6, 0.5],
  "breathe-day": [2560, 1440, "forest", 0.55, 0.6],
  "breathe-day-tall": [1080, 1920, "forest", 0.6, 0.6],
  "breathe-night": [2560, 1440, "night", 0.5, 0.6],
  "breathe-night-tall": [1080, 1920, "night", 0.55, 0.6],
  "join-day": [1600, 2000, "air", 0.5, 0.4],
  "join-night": [1600, 2000, "night", 0.75, 0.5],
  "about-day": [2560, 1100, "grove", 0.4, 0.5],
  "about-night": [2560, 1100, "night", 0.5, 0.5],
  "meaning-day": [2560, 1100, "forest", 0.6, 0.55],
  "meaning-night": [2560, 1100, "night", 0.5, 0.5],
  "name-sylph": [1200, 1600, "air", 0.5, 0.4],
  "name-corps": [1400, 1400, "grove", 0.45, 0.55],
  "realm-air": [2000, 1500, "air", 0.5, 0.35],
  "realm-water": [2000, 1500, "forest", 0.55, 0.6],
  "realm-ocean": [2000, 1500, "night", 0.5, 0.7],
  "realm-mountain": [2000, 1500, "valley", 0.5, 0.6],
  "realm-forest": [2000, 1500, "grove", 0.4, 0.5],
  "realm-wildlife": [2000, 1500, "wild", 0.5, 0.45],
  "kin-deer": [1200, 1600, "wild", 0.2, 0.4],
  "kin-night": [1600, 1200, "night", 0.7, 0.3],
  "kin-ocean": [2000, 1000, "grove", 0.45, 0.5],
  "kin-bird": [1200, 1600, "night", 0.75, 0.75],
  "kin-meadow": [2000, 1000, "wild", 0.7, 0.75],
  "kin-people": [1600, 1200, "forest", 0.62, 0.72],
};

/* Every picture under /artwork (outside the inspiration folder), by name without extension. */
const found = new Map();
for (const e of await readdir(root, { recursive: true, withFileTypes: true })) {
  if (!e.isFile() || !/\.(png|jpe?g|webp)$/i.test(e.name)) continue;
  const dir = e.parentPath ?? e.path;
  if (path.relative(root, dir).split(path.sep)[0] === "inspiration") continue;
  found.set(e.name.replace(/\.[^.]+$/, "").toLowerCase(), path.join(dir, e.name));
}
const own = async (slot) => found.get(slot) ?? null;

/** Crop the largest box of the slot's shape around the focus point, then scale down. */
async function build(slot, [w, h, fallback, fx, fy]) {
  const mine = await own(slot);
  const file = mine ?? path.join(root, ph[fallback].file);
  const keep = mine ? 1 : ph[fallback].keep;
  const meta = await sharp(file).metadata();
  const sw = meta.width;
  const sh = Math.round(meta.height * keep);
  const ratio = w / h;
  let cw = sw;
  let ch = Math.round(sw / ratio);
  if (ch > sh) {
    ch = sh;
    cw = Math.round(sh * ratio);
  }
  const left = Math.round(Math.min(Math.max(sw * fx - cw / 2, 0), sw - cw));
  const top = Math.round(Math.min(Math.max(sh * fy - ch / 2, 0), sh - ch));
  // Pictures smaller than their slot are resampled up to 1.5× with a light sharpen;
  // beyond that only a real (AI) upscale of the source adds detail.
  const tw = Math.min(w, Math.round(cw * (mine ? 1.5 : 1)));
  let pipe = sharp(file)
    .extract({ left, top, width: cw, height: ch })
    .resize({ width: tw, height: Math.round(tw / ratio), kernel: "lanczos3" });
  if (tw > cw) pipe = pipe.sharpen({ sigma: 0.6 });
  const info = await pipe
    .webp({ quality: 80, effort: 6, smartSubsample: true })
    .toBuffer({ resolveWithObject: true });
  // A short content fingerprint in the name, so a changed picture always gets a new address
  // and no browser or CDN keeps showing the old one.
  const hash = createHash("sha1").update(info.data).digest("hex").slice(0, 8);
  const name = `${slot}.${hash}.webp`;
  await writeFile(path.join(out, name), info.data);
  manifest[slot] = `/images/${name}`;
  info.size = info.data.length;
  info.width = info.info.width;
  info.height = info.info.height;
  const size = `${info.width}x${info.height}`;
  console.log(`${slot.padEnd(20)} ${size.padEnd(10)} ${String(Math.round(info.size / 1024)).padStart(4)} KB  ${mine ? "artwork" : `placeholder (${fallback})`}`);
}

await mkdir(out, { recursive: true });
const manifest = {};
for (const [slot, spec] of Object.entries(slots)) await build(slot, spec);

// Remove web images from earlier runs, then record the current names for the site.
const keep = new Set(Object.values(manifest).map((p) => path.basename(p)));
for (const f of await readdir(out)) if (f.endsWith(".webp") && !keep.has(f)) await unlink(path.join(out, f));
await writeFile(
  path.resolve(import.meta.dirname, "..", "src", "lib", "images.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);

// A JPEG of the hero for the social share card (the share renderer reads JPEG/PNG).
await sharp(await readFile(path.join(out, path.basename(manifest["hero-day"]))))
  .resize({ width: 1200, height: 630, fit: "cover", position: "attention" })
  .jpeg({ quality: 80, mozjpeg: true })
  .toFile(path.join(out, "og.jpg"));
console.log("og.jpg               1200x630");
