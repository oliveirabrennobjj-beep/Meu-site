// Captura quadros da composição (cada quadro é função pura do tempo).
// uso: node capture.cjs stills t1 t2 ...   |   node capture.cjs frames <fps> <dur> <outdir>
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const URL = "http://localhost:8765/brag-output/work/v3/index.html";
(async () => {
  const mode = process.argv[2];
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; pg.on("pageerror", e => errs.push(String(e))); pg.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await pg.goto(URL, { waitUntil: "networkidle" });
  await pg.evaluate("window.ready");
  const stage = await pg.$("#stage");
  if (mode === "stills") {
    const out = path.join(__dirname, "stills"); fs.mkdirSync(out, { recursive: true });
    for (const t of process.argv.slice(3)) { await pg.evaluate(`window.render(${t})`); await stage.screenshot({ path: `${out}/t${parseFloat(t).toFixed(2).padStart(5, "0")}.png` }); }
  } else {
    const fps = parseInt(process.argv[3]), dur = parseFloat(process.argv[4]), out = process.argv[5]; fs.mkdirSync(out, { recursive: true });
    const n = Math.round(fps * dur);
    for (let i = 0; i < n; i++) {
      await pg.evaluate(`window.render(${i / fps})`);
      await stage.screenshot({ path: `${out}/f${String(i).padStart(5, "0")}.jpg`, type: "jpeg", quality: 93 });
      if (i % 90 === 0) console.log("frame", i, "/", n);
    }
  }
  console.log("errors:", errs);
  await b.close();
})();
