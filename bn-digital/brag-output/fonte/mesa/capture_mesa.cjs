// Captura quadros de uma composição "mesa" (cada quadro é função pura do tempo).
// uso: node capture_mesa.cjs <a|b> stills t1 t2 ...   |   node capture_mesa.cjs <a|b> frames <fps> <dur> <outdir>
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
(async () => {
  const qual = process.argv[2], mode = process.argv[3];
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; pg.on("pageerror", e => errs.push(String(e))); pg.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await pg.goto(`http://localhost:8765/brag-output/work/mesa-${qual}/index.html`, { waitUntil: "networkidle" });
  await pg.evaluate("window.ready");
  const stage = await pg.$("#stage");
  if (mode === "stills") {
    const out = path.join(__dirname, `mesa-${qual}`, "stills"); fs.mkdirSync(out, { recursive: true });
    for (const t of process.argv.slice(4)) { await pg.evaluate(`window.render(${t})`); await stage.screenshot({ path: `${out}/t${parseFloat(t).toFixed(2).padStart(5, "0")}.png` }); }
  } else {
    const fps = parseInt(process.argv[4]), dur = parseFloat(process.argv[5]), out = process.argv[6]; fs.mkdirSync(out, { recursive: true });
    const n = Math.round(fps * dur);
    for (let i = 0; i < n; i++) {
      await pg.evaluate(`window.render(${i / fps})`);
      await stage.screenshot({ path: `${out}/f${String(i).padStart(5, "0")}.jpg`, type: "jpeg", quality: 93 });
      if (i % 120 === 0) console.log("frame", i, "/", n);
    }
  }
  console.log("errors:", errs);
  await b.close();
})();
