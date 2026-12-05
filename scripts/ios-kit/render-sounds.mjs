// Records the app's sounds to ios/Kit/Sounds/*.wav for the native app. The
// web app synthesizes them live (src/services/SoundEngine.ts); here the same
// recipes run in Chromium's OfflineAudioContext, so the files are the exact
// sounds. Run: node scripts/ios-kit/render-sounds.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire, stripTypeScriptTypes } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const SAMPLE_RATE = 48000;
const source =
  stripTypeScriptTypes(readFileSync(join(root, "src/services/SoundEngine.ts"), "utf8")) +
  "\nwindow.__tq = { SOUNDS, SoundEngine, LEVEL };\n";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent("<!doctype html><title>sounds</title>");
// Repeatable noise and jitter: a seeded random generator (mulberry32)
await page.evaluate(() => {
  let seed = 0x7a51;
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
});
await page.addScriptTag({ type: "module", content: source });
await page.waitForFunction(() => window.__tq);

const files = await page.evaluate(async (rate) => {
  const { SOUNDS, SoundEngine, LEVEL } = window.__tq;
  const wav = (samples) => {
    const bytes = new DataView(new ArrayBuffer(44 + samples.length * 2));
    const text = (at, s) => [...s].forEach((c, i) => bytes.setUint8(at + i, c.charCodeAt(0)));
    text(0, "RIFF");
    bytes.setUint32(4, 36 + samples.length * 2, true);
    text(8, "WAVE");
    text(12, "fmt ");
    bytes.setUint32(16, 16, true);
    bytes.setUint16(20, 1, true); // PCM
    bytes.setUint16(22, 1, true); // mono
    bytes.setUint32(24, rate, true);
    bytes.setUint32(28, rate * 2, true);
    bytes.setUint16(32, 2, true);
    bytes.setUint16(34, 16, true);
    text(36, "data");
    bytes.setUint32(40, samples.length * 2, true);
    samples.forEach((v, i) => bytes.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true));
    let binary = "";
    new Uint8Array(bytes.buffer).forEach((b) => (binary += String.fromCharCode(b)));
    return btoa(binary);
  };
  const out = {};
  for (const name of Object.keys(SOUNDS)) {
    const context = new OfflineAudioContext(1, Math.round(rate * 0.3), rate);
    const engine = new SoundEngine();
    const master = context.createGain();
    master.gain.value = LEVEL;
    master.connect(context.destination);
    // The engine's own fields, as prime() sets them
    engine.context = context;
    engine.output = master;
    engine.noiseBuffer = SoundEngine.makeNoise(context);
    SOUNDS[name](engine, 0);
    const data = (await context.startRendering()).getChannelData(0);
    let end = data.length;
    while (end > 0 && Math.abs(data[end - 1]) < 1e-4) end--;
    const samples = Array.from(data.subarray(0, Math.min(data.length, end + Math.round(rate * 0.005))));
    const peak = samples.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    out[name] = { base64: wav(samples), ms: Math.round((samples.length / rate) * 1000), peak: Math.round(peak * 100) / 100 };
  }
  return out;
}, SAMPLE_RATE);
await browser.close();

for (const [name, { base64, ms, peak }] of Object.entries(files)) {
  writeFileSync(join(root, "ios/Kit/Sounds", `${name}.wav`), Buffer.from(base64, "base64"));
  console.log(`ios/Kit/Sounds/${name}.wav  ${ms} ms  peak ${peak}`);
}
