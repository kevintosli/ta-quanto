// Checks the path conversion behind ios/Kit/LucideIcons.swift: each icon
// is drawn in Chromium twice, from Lucide's own SVG and from the converted
// paths (absolute lines and cubic curves, as Swift draws them), and the two
// images must match. Run: node scripts/ios-kit/check-icons.mjs
import { createRequire } from "node:module";
import { ICONS, lucideNodes } from "./generate.mjs";
import { parsePath, toPathData } from "./svg-path.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const SIZE = 240; // 10× Lucide's 24px box

const attrs = (a) =>
  Object.entries(a)
    .filter(([k]) => k !== "key")
    .map(([k, v]) => `${k}="${v}"`)
    .join(" ");
const svg = (nodes) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${nodes
    .map(([tag, a]) => `<${tag} ${attrs(a)}/>`)
    .join("")}</svg>`;
const converted = (nodes) => nodes.map(([tag, a]) => (tag === "path" ? [tag, { d: toPathData(parsePath(a.d)) }] : [tag, a]));

const pairs = [];
for (const [swift, lucide] of Object.entries(ICONS)) {
  const nodes = await lucideNodes(lucide);
  pairs.push({ swift, original: svg(nodes), converted: svg(converted(nodes)) });
}

const browser = await chromium.launch();
const page = await browser.newPage();
const results = await page.evaluate(
  async ({ pairs, size }) => {
    const draw = (markup) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const canvas = new OffscreenCanvas(size, size);
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "white";
          ctx.fillRect(0, 0, size, size);
          ctx.drawImage(img, 0, 0);
          resolve(ctx.getImageData(0, 0, size, size).data);
        };
        img.onerror = reject;
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(markup);
      });
    const out = [];
    for (const { swift, original, converted } of pairs) {
      const a = await draw(original);
      const b = await draw(converted);
      let ink = 0;
      let differ = 0;
      for (let i = 0; i < a.length; i += 4) {
        if (a[i] < 128) ink++;
        if (Math.abs(a[i] - b[i]) > 64) differ++;
      }
      out.push({ swift, ink, differ });
    }
    return out;
  },
  { pairs, size: SIZE }
);
await browser.close();

let failed = false;
for (const { swift, ink, differ } of results) {
  // Anti-aliasing differs on a few edge pixels where arcs meet (a shift of
  // ~0.02 of a 24pt icon's unit); a wrong curve changes thousands
  const ok = ink > 0 && differ <= Math.max(8, ink * 0.005);
  if (!ok) failed = true;
  console.log(`${ok ? "ok  " : "FAIL"} ${swift.padEnd(12)} ink ${String(ink).padStart(6)}  different pixels ${differ}`);
}
process.exit(failed ? 1 : 0);
