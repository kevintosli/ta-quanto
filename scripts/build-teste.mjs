// Test build, published as a claude.ai Artifact (separate from GitHub Pages):
// relative paths, no analytics, no PWA, and on a computer the app shows in a
// phone-wide column instead of the QR code. Output: dist-teste/ (page.html
// is the Artifact page, assets/ and fonts/ are published beside it).
import { execSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";

const OUT = "dist-teste";
rmSync(OUT, { recursive: true, force: true });
execSync(`npx tsc --noEmit && npx vite build --mode teste --base ./ --outDir ${OUT}`, { stdio: "inherit" });

let html = readFileSync(`${OUT}/index.html`, "utf8");
const head = html.slice(html.indexOf("<head>") + 6, html.indexOf("</head>"));
const body = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>"));

const keep = head
  .replace(/<!--[\s\S]*?-->/g, "")
  // Analytics (Google tag) and its inline setup
  .replace(/<script async src="https:\/\/www\.googletagmanager\.com[^>]*><\/script>\s*<script>[\s\S]*?<\/script>/, "")
  // The Artifact page gets its own title and charset (the app's viewport
  // stays: no pinch zoom, drawn under the status bar)
  .replace(/<title>[\s\S]*?<\/title>/, "")
  .replace(/<meta\s+charset[^>]*>/g, "")
  // PWA bits: manifest, icons, splash screens (not used inside an Artifact)
  .replace(/<link rel="(manifest|apple-touch-icon|apple-touch-startup-image|mask-icon|icon)"[^>]*>/g, "")
  .replace(/<meta name="(apple-mobile-web-app[^"]*|mobile-web-app-capable|theme-color)"[^>]*>/g, "")
  .replace(/\n\s*\n+/g, "\n");

const page = `<title>Tá Quanto Testes</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
  /* The app handles the safe areas itself (--tq-top, --tq-bottom) */
  :root { padding: 0 !important; color-scheme: dark; }
  html, body { background: #000; }
  /* On a computer: a phone-wide column; the transform keeps the app's
     fixed parts (toasts, sheets) inside it */
  @media (min-width: 600px) {
    #root { left: 50% !important; right: auto !important; width: 430px; transform: translateX(-50%); box-shadow: 0 0 0 1px #27272a; }
  }
</style>
${keep.trim()}
${body.trim()}
`;
writeFileSync(`${OUT}/page.html`, page);
console.log(`\n${OUT}/page.html pronto`);
