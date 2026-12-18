// Uso: node scripts/stills.mjs <prefixo> <seg,seg,...> [escala]  (um bundle só, vários quadros em JPG)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [prefix, times, scale = "0.5"] = process.argv.slice(2);
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "swangle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const inputProps = process.env.POST ? { post: JSON.parse(process.env.POST) } : {};
const composition = await selectComposition({ serveUrl, id: "Poste13", browserExecutable, chromiumOptions, inputProps });
const onBrowserLog = (l) => { if (!/GPU stall|swiftshader/.test(l.text)) console.log(`[${l.type}]`, l.text.slice(0, 300)); };
for (const s of times.split(",").map(Number)) {
  const frame = Math.round(s * 30), t0 = Date.now();
  await renderStill({ composition, serveUrl, frame, output: `${prefix}${s}.jpg`, imageFormat: "jpeg", jpegQuality: 85, scale: Number(scale),
    inputProps, browserExecutable, chromiumOptions, timeoutInMilliseconds: 240000, onBrowserLog });
  console.log("still", s, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
