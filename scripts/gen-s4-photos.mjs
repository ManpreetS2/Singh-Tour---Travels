/**
 * Generate S4 destination derivatives from Commons originals.
 * Crops: 4x5 (400/480/640/828/1200) and st 8:7 (900/1300/1700).
 * Encoding: AVIF q50, WebP q72 via sharp.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = "/tmp/s4-orig";
const OUT = path.join(ROOT, "public/images/destinations");

/** Focal point + zoom (1 = full fit cover; >1 zooms in). */
const FOCAL = {
  amritsar: { cx: 0.5, cy: 0.42, zoom: 1.05 },
  delhi: { cx: 0.5, cy: 0.45, zoom: 1.08 },
  agra: { cx: 0.5, cy: 0.48, zoom: 1.0 },
  jaipur: { cx: 0.52, cy: 0.45, zoom: 1.1 },
  shimla: { cx: 0.5, cy: 0.55, zoom: 1.0 },
  manali: { cx: 0.5, cy: 0.35, zoom: 1.05 },
  ladakh: { cx: 0.48, cy: 0.4, zoom: 1.08 },
  rishikesh: { cx: 0.5, cy: 0.48, zoom: 1.0 },
  haridwar: { cx: 0.5, cy: 0.58, zoom: 1.05 },
  kedarnath: { cx: 0.5, cy: 0.48, zoom: 1.12 },
  "vaishno-devi": { cx: 0.5, cy: 0.42, zoom: 1.15 },
  srinagar: { cx: 0.42, cy: 0.55, zoom: 1.05 },
};

const SIZES = {
  "4x5": { ratio: 4 / 5, widths: [400, 480, 640, 828, 1200] },
  st: { ratio: 8 / 7, widths: [900, 1300, 1700] },
};

function cropBox(w, h, ratio, focal) {
  const { cx, cy, zoom } = focal;
  let cw, ch;
  if (w / h > ratio) {
    ch = h / zoom;
    cw = ch * ratio;
  } else {
    cw = w / zoom;
    ch = cw / ratio;
  }
  cw = Math.min(cw, w);
  ch = Math.min(ch, h);
  let left = cx * w - cw / 2;
  let top = cy * h - ch / 2;
  left = Math.max(0, Math.min(left, w - cw));
  top = Math.max(0, Math.min(top, h - ch));
  return {
    left: Math.round(left),
    top: Math.round(top),
    width: Math.round(cw),
    height: Math.round(ch),
  };
}

async function encode(buf, outBase) {
  await Promise.all([
    sharp(buf)
      .avif({ quality: 50, effort: 4 })
      .toFile(`${outBase}.avif`),
    sharp(buf)
      .webp({ quality: 72 })
      .toFile(`${outBase}.webp`),
  ]);
}

async function processPlace(id) {
  const srcPath = path.join(SRC, `${id}.jpg`);
  if (!fs.existsSync(srcPath)) throw new Error(`missing ${srcPath}`);
  const meta = await sharp(srcPath).metadata();
  const w = meta.width;
  const h = meta.height;
  const focal = FOCAL[id];
  console.log(`${id}: ${w}x${h}`);

  for (const [key, { ratio, widths }] of Object.entries(SIZES)) {
    const box = cropBox(w, h, ratio, focal);
    const cropped = await sharp(srcPath)
      .extract(box)
      .toBuffer({ resolveWithObject: true });

    for (const tw of widths) {
      const th = Math.round(tw / ratio);
      // st-1700 from shimla 1756-wide crop may upscale slightly — allowed by photos.md
      const resized = await sharp(cropped.data)
        .resize(tw, th, { fit: "fill" })
        .toBuffer();
      const outBase = path.join(OUT, `${id}-${key}-${tw}`);
      await encode(resized, outBase);
      const av = fs.statSync(`${outBase}.avif`).size;
      console.log(`  ${key}-${tw}: ${(av / 1024).toFixed(1)} KB avif`);
    }
  }
}

fs.mkdirSync(OUT, { recursive: true });
const ids = Object.keys(FOCAL);
for (const id of ids) {
  await processPlace(id);
}
console.log("ALL DONE");
