# Gera as composições dos vídeos "mesa" (A: cardápio na mesa, B: o cliente chama, a equipe atende).
import re
HEAD = r'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>BN Digital — mesa __Q__</title>
<style>
  @font-face { font-family: "PF"; src: url("../../../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2") format("woff2"); font-weight: 400 900; }
  @font-face { font-family: "PF"; src: url("../../../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-italic.woff2") format("woff2"); font-weight: 400 900; font-style: italic; }
  @font-face { font-family: "IN"; src: url("../../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2") format("woff2"); font-weight: 100 900; }
  :root { --blue: #0a66e8; --blue-d: #4da3ff; --ink: #0a0a0f; --soft: #55555e; --soft-d: #a1a1a8; --wa: #25d366; }
  html, body { margin: 0; background: #000; }
  #stage { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #000; font-family: "IN", sans-serif; -webkit-font-smoothing: antialiased; }
  .scene { position: absolute; inset: 0; opacity: 0; }
  .abs { position: absolute; }
  .serif { font-family: "PF", serif; font-weight: 800; letter-spacing: -0.025em; line-height: 1.06; }
  .cx { left: 0; right: 0; text-align: center; }
  .phone { position: absolute; border-radius: 62px; background: #1c1c1e; padding: 14px; box-sizing: border-box; box-shadow: 0 60px 120px -40px rgba(0,0,0,.75), 0 0 0 2px rgba(255,255,255,.14); }
  .screen { position: relative; width: 100%; height: 100%; border-radius: 48px; overflow: hidden; background: #000; }
  .notch { position: absolute; left: 50%; top: 14px; width: 30%; height: 30px; transform: translateX(-50%); border-radius: 20px; background: #000; z-index: 50; }
  .chip { display: inline-flex; align-items: center; gap: 14px; padding: 18px 32px; border-radius: 999px; font-size: 36px; font-weight: 600; }
  .tap { position: absolute; width: 96px; height: 96px; margin: -48px 0 0 -48px; border-radius: 50%; background: rgba(255,255,255,.5); border: 4px solid #fff; box-shadow: 0 6px 20px rgba(0,0,0,.35); opacity: 0; z-index: 40; }
</style>
</head>
<body>
<div id="stage">
'''
TAIL_SVG = r'''
<svg width="0" height="0" style="position:absolute"><defs><path id="wa" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.04 21.8h-.01a9.9 9.9 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.9 9.9 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.46-4.44 9.9-9.89 9.9zM12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.41A11.82 11.82 0 0 0 12.05 0z"/></defs></svg>
'''
JS = r'''
const $ = (id) => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const outCubic = (x) => 1 - Math.pow(1 - x, 3);
const outBack = (x) => { const c = 1.4; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, x) => a + (b - a) * x;
function sceneOpacity(t, a, b, fi = 0.16, fo = 0.14) { if (t < a || t > b) return 0; return Math.min(fi ? prog(t, a, a + fi) : 1, fo ? 1 - prog(t, b - fo, b) : 1); }
function enter(el, t, at, dur = 0.5, dy = 50, ease = outCubic) { const p = ease(prog(t, at, at + dur)); el.style.opacity = clamp(prog(t, at, at + dur * 0.7)); el.style.transform = `translateY(${(1 - p) * dy}px)`; }
function center(el, box) { const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2]; }
function tapAt(el, t, x, y, at) { el.style.left = x + "px"; el.style.top = y + "px";
  const a = prog(t, at - 0.25, at - 0.05), press = prog(t, at, at + 0.15), gone = prog(t, at + 0.25, at + 0.45);
  el.style.opacity = clamp(a) * (1 - gone); el.style.transform = `scale(${lerp(1.25, 1, a) - 0.18 * Math.sin(Math.PI * press)})`; }
function rings(box, cx, cy) { for (let i = 0; i < 3; i++) { const r = document.createElement("div"); r.className = "abs";
  r.style.cssText = `left:calc(${cx} - 110px); top:calc(${cy} - 110px); width:220px; height:220px; border-radius:50%; border:6px solid #4da3ff; opacity:0`; box.appendChild(r); } }
function pulse(box, t, st) { [...box.children].forEach((r, i) => { const s = st + i * 0.5, cyc = (((t - s) % 1.5) + 1.5) % 1.5 / 1.5; r.style.opacity = t > s ? (1 - cyc) * 0.9 : 0; r.style.transform = `scale(${0.5 + cyc * 1.8})`; }); }
'''
READY = r'''
window.ready = (async () => {
  for (const f of ['800 100px "PF"', 'italic 800 100px "PF"', '600 40px "IN"']) await document.fonts.load(f);
  await document.fonts.ready;
  await Promise.all([...document.images].map((im) => im.decode().catch(() => {})));
  window.render(0);
  return true;
})();
'''
OUTRO = lambda top: f'''
  <section class="scene" id="s_out" style="background:linear-gradient(180deg,#0b3aa8 0%,#06215f 55%,#020a1f 100%)">
    <div class="abs" style="left:180px; top:-260px; width:720px; height:720px; border-radius:50%; background:radial-gradient(closest-side, rgba(77,163,255,.6), transparent)"></div>
    <img id="o-logo" class="abs" src="../../../public/logo-bn-digital.webp" style="left:420px; top:{top}px; width:240px; height:240px; border-radius:50%; box-shadow:0 0 0 8px rgba(255,255,255,.12)">
    <div class="abs cx serif" id="o-title" style="top:{top+300}px; font-size:104px; color:#fff; padding:0 60px">__OTITLE__</div>
    <div class="abs cx" id="o-sub" style="top:{top+700}px; font-size:42px; line-height:1.4; color:rgba(255,255,255,.85); font-weight:500; padding:0 100px">__OSUB__</div>
    <div class="abs cx" id="o-pill" style="top:{top+880}px">
      <div style="display:inline-flex; align-items:center; gap:26px; background:#fff; color:var(--ink); border-radius:999px; padding:32px 60px; font-size:66px; font-weight:800">
        <svg viewBox="0 0 24 24" width="72" height="72" fill="#25d366"><use href="#wa"/></svg>(22) 99705-2912
      </div>
    </div>
    <div class="abs cx" id="o-ig" style="top:{top+1090}px; font-size:44px; color:#fff; font-weight:600">@bn_digital__sites_e_nfc</div>
    <div class="abs cx" id="o-city" style="top:{top+1170}px; font-size:34px; color:rgba(255,255,255,.7)">Casimiro de Abreu · RJ</div>
  </section>
'''
OUTRO_JS = lambda a: f'''
  $("s_out").style.opacity = sceneOpacity(t, T.out[0], T.out[1] + 0.01, 0.18, 0);
  {{ const p = prog(t, {a+0.05}, {a+0.6}); $("o-logo").style.opacity = clamp(p * 2); $("o-logo").style.transform = `scale(${{lerp(0.7, 1, outBack(p))}})`; }}
  enter($("o-title"), t, {a+0.3}, 0.55, 50); enter($("o-sub"), t, {a+0.8}, 0.45, 30);
  {{ const p = prog(t, {a+1.1}, {a+1.6}); $("o-pill").style.opacity = clamp(p * 1.6); $("o-pill").style.transform = `scale(${{lerp(0.85, 1, outBack(p))}})`; }}
  enter($("o-ig"), t, {a+1.35}, 0.45, 24); enter($("o-city"), t, {a+1.5}, 0.45, 24);
'''
REVEAL = lambda title: f'''
  <section class="scene" id="s2" style="background:#000">
    <div class="abs" style="left:-200px; top:260px; width:1480px; height:1200px; background:radial-gradient(closest-side, rgba(10,102,232,.55), transparent)"></div>
    <img id="s2-logo" class="abs" src="../../../public/logo-bn-digital.webp" style="left:340px; top:440px; width:400px; height:400px; border-radius:50%; box-shadow:0 40px 120px rgba(10,102,232,.5)">
    <div class="abs cx serif" id="s2-t" style="top:920px; font-size:112px; color:#fff; padding:0 50px">{title}</div>
  </section>
'''

# ------------------------------------------------------------------ A: cardápio na mesa (19,2 s)
A = HEAD.replace("__Q__", "A") + r'''
  <section class="scene" id="s1" style="background:#fff">
    <div class="abs cx serif" id="a1" style="top:560px; font-size:128px; color:var(--ink); padding:0 50px">Cardápio de papel <span style="font-style:italic; color:var(--blue)">manchado?</span></div>
    <div class="abs cx serif" id="a2" style="top:1010px; font-size:128px; color:var(--ink); padding:0 50px">Reimprimindo <span style="font-style:italic; color:var(--blue)">todo mês?</span></div>
  </section>
''' + REVEAL('Uma placa na mesa <span style="font-style:italic; color:var(--blue-d)">resolve.</span>') + r'''
  <section class="scene" id="s3" style="background:#000">
    <div class="abs cx serif" id="s3-t" style="top:130px; font-size:96px; color:#fff">Encosta o celular.<br><span style="font-style:italic; color:var(--blue-d)">O cardápio abre.</span></div>
    <div class="abs" id="s3-photo" style="left:230px; top:440px; width:620px; height:350px">
      <div style="position:absolute; inset:0; border-radius:40px; background:linear-gradient(160deg,#1b1d25,#050507); border:3px solid rgba(255,255,255,.18); box-shadow:0 40px 80px -30px rgba(10,102,232,.55); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; color:#fff">
        <div style="font-size:26px; letter-spacing:.16em; font-weight:700; color:#bfe0ff">APROXIME SEU CELULAR</div>
        <div class="serif" style="font-size:100px">Cardápio</div>
        <svg viewBox="0 0 24 24" width="76" height="76" fill="none" stroke="#7fbaff" stroke-width="1.8" stroke-linecap="round"><path d="M6 8.32a7.43 7.43 0 0 1 0 7.36"/><path d="M9.46 6.21a11.76 11.76 0 0 1 0 11.58"/><path d="M12.91 4.1a16.1 16.1 0 0 1 0 15.8"/><path d="M16.37 2a20.16 20.16 0 0 1 0 20"/></svg>
      </div>
      <div id="s3-rings"></div>
    </div>
    <div class="abs cx" id="s3-exp" style="top:806px; font-size:26px; color:var(--soft-d)">Exemplo de placa</div>
    <div class="phone" id="s3-phone" style="left:310px; top:880px; width:460px; height:830px">
      <div class="screen"><img src="../../../public/trabalhos/x-coco-lanches.webp" style="position:absolute; left:0; top:0; width:100%; height:100%; object-fit:cover; object-position:top"><div class="notch"></div></div>
    </div>
    <div class="abs cx" id="s3-c1" style="top:1740px"><span class="chip" style="background:rgba(77,163,255,.16); color:#cfe5ff">Sem baixar aplicativo</span></div>
    <div class="abs cx" id="s3-c2" style="top:1820px"><span class="chip" style="background:rgba(77,163,255,.16); color:#cfe5ff; font-size:30px">QR code junto, pra qualquer celular</span></div>
  </section>
  <section class="scene" id="s4" style="background:#000">
    <div class="abs" style="left:-100px; top:300px; width:1280px; height:1100px; background:radial-gradient(closest-side, rgba(10,102,232,.4), transparent)"></div>
    <div class="abs cx serif" id="s4-t" style="top:640px; font-size:124px; color:#fff; padding:0 60px">Mudou um preço?<br><span style="font-style:italic; color:var(--blue-d)">A placa continua a mesma.</span></div>
    <div class="abs cx" id="s4-s" style="top:1200px"><span class="chip" style="background:rgba(77,163,255,.16); color:#cfe5ff">Cardápio digital e placa, com a sua logo</span></div>
  </section>
''' + OUTRO(300).replace("__OTITLE__", 'Quer o <span style="font-style:italic">cardápio digital</span> da sua mesa?').replace("__OSUB__", 'A gente monta e manda<br>uma prévia no WhatsApp.<br>Sem compromisso.') + TAIL_SVG + "\n<script>" + JS + r'''
const T = { s1: [0, 3.4], s2: [3.4, 6.2], s3: [6.2, 12.4], s4: [12.4, 15.6], out: [15.6, 19.2] };
window.DURATION = 19.2;
const rg = $("s3-rings"); rings(rg, "50%", "50%");
window.render = function (t) {
  $("s1").style.opacity = sceneOpacity(t, ...T.s1, 0, 0.12);
  enter($("a1"), t, 0.05, 0.5, 60); enter($("a2"), t, 0.85, 0.5, 60);
  $("s2").style.opacity = sceneOpacity(t, ...T.s2);
  { const p = prog(t, 3.45, 4.1); $("s2-logo").style.opacity = clamp(p * 2); $("s2-logo").style.transform = `scale(${lerp(0.6, 1, outBack(p))})`; }
  enter($("s2-t"), t, 3.9, 0.55, 40);
  $("s3").style.opacity = sceneOpacity(t, ...T.s3);
  enter($("s3-t"), t, 6.25, 0.5, 40); enter($("s3-photo"), t, 6.4, 0.6, 80);
   pulse(rg, t, 7.0);
  { const p = outCubic(prog(t, 8.4, 9.1)); $("s3-phone").style.opacity = clamp(p * 1.6); $("s3-phone").style.transform = `translateY(${(1 - p) * 220}px)`; }
  enter($("s3-c1"), t, 9.7, 0.45, 24); enter($("s3-c2"), t, 10.3, 0.45, 24);
  $("s4").style.opacity = sceneOpacity(t, ...T.s4);
  enter($("s4-t"), t, 12.5, 0.55, 40); enter($("s4-s"), t, 13.3, 0.45, 24);
''' + OUTRO_JS(15.6) + "};\n" + READY + "</script>\n</div>\n</body>\n</html>\n"
A = A.replace("</div>\n<svg width", "<svg width", 1)

open("mesa-a/index.html", "w").write(A)

# ------------------------------------------------------------------ B: o cliente chama, a equipe atende (25,4 s)
B = HEAD.replace("__Q__", "B") + r'''
  <section class="scene" id="s1" style="background:#fff">
    <div class="abs cx serif" id="b1" style="top:600px; font-size:132px; color:var(--ink); padding:0 50px">Levantar a mão</div>
    <div class="abs cx serif" id="b2" style="top:800px; font-size:132px; color:var(--ink); padding:0 50px"><span style="font-style:italic; color:var(--blue)">pra pedir a conta?</span></div>
  </section>
''' + REVEAL('A placa na mesa <span style="font-style:italic; color:var(--blue-d)">chama por ele.</span>') + r'''
  <section class="scene" id="s3" style="background:#000">
    <div class="abs cx serif" id="s3-t" style="top:120px; font-size:82px; color:#fff">Encosta.<br><span style="font-style:italic; color:var(--blue-d)">A mensagem já vai pronta.</span></div>
    <div class="abs" id="s3-photo" style="left:230px; top:440px; width:620px; height:330px">
      <div style="position:absolute; inset:0; border-radius:40px; background:linear-gradient(160deg,#1d6cf0,#0a3fa8); border:3px solid rgba(255,255,255,.18); box-shadow:0 40px 80px -30px rgba(10,102,232,.55); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; color:#fff">
        <div style="font-size:26px; letter-spacing:.16em; font-weight:700; color:#bfe0ff">APROXIME SEU CELULAR</div>
        <div class="serif" style="font-size:100px">Mesa 5</div>
        <svg viewBox="0 0 24 24" width="76" height="76" fill="none" stroke="#7fbaff" stroke-width="1.8" stroke-linecap="round"><path d="M6 8.32a7.43 7.43 0 0 1 0 7.36"/><path d="M9.46 6.21a11.76 11.76 0 0 1 0 11.58"/><path d="M12.91 4.1a16.1 16.1 0 0 1 0 15.8"/><path d="M16.37 2a20.16 20.16 0 0 1 0 20"/></svg>
      </div>
      <div id="s3-rings"></div>
    </div>
    
    <div class="phone" id="s3-phone" style="left:300px; top:810px; width:480px; height:860px">
      <div class="screen" id="s3-screen" style="background:#efeae2">
        <div style="height:150px; background:#075e54; display:flex; align-items:flex-end; gap:18px; padding:0 26px 22px; box-sizing:border-box; color:#fff">
          <div style="width:70px; height:70px; border-radius:50%; background:#128c4b; display:grid; place-items:center"><svg viewBox="0 0 24 24" width="40" height="40" fill="#fff"><use href="#wa"/></svg></div>
          <div><div style="font-size:30px; font-weight:700">Restaurante</div><div style="font-size:21px; opacity:.8">WhatsApp do restaurante</div></div>
        </div>
        <div class="abs" id="sent1" style="right:22px; top:190px; max-width:340px; background:#d9fdd3; border-radius:24px 24px 6px 24px; padding:18px 24px; font-size:27px; color:#111; box-shadow:0 2px 4px rgba(0,0,0,.08); opacity:0">Mesa 5: ver o cardápio <span style="color:#53bdeb; font-size:22px">✓✓</span></div>
        <div class="abs" id="sent2" style="right:22px; top:300px; max-width:340px; background:#d9fdd3; border-radius:24px 24px 6px 24px; padding:18px 24px; font-size:27px; color:#111; box-shadow:0 2px 4px rgba(0,0,0,.08); opacity:0">Mesa 5: chamar o garçom <span style="color:#53bdeb; font-size:22px">✓✓</span></div>
        <div class="abs" id="sent3" style="right:22px; top:410px; max-width:340px; background:#d9fdd3; border-radius:24px 24px 6px 24px; padding:18px 24px; font-size:27px; color:#111; box-shadow:0 2px 4px rgba(0,0,0,.08); opacity:0">Mesa 5: pedir a conta <span style="color:#53bdeb; font-size:22px">✓✓</span></div>
        <div class="abs" style="left:0; right:0; bottom:0; padding:20px; display:flex; gap:14px; align-items:flex-end">
          <div id="compose" style="flex:1; background:#fff; border-radius:30px; padding:20px 24px; font-size:27px; color:#111; box-shadow:0 2px 4px rgba(0,0,0,.08); opacity:0">Mesa 5: ver o cardápio</div>
          <div id="sendbtn" style="width:84px; height:84px; border-radius:50%; background:#00a884; display:grid; place-items:center; flex:none"><svg viewBox="0 0 24 24" width="40" height="40" fill="#fff"><path d="M3.4 20.4 21 12 3.4 3.6l-.01 6.53L15 12 3.39 13.87z"/></svg></div>
        </div>
        <div class="tap" id="s3-tap"></div>
        <div class="notch"></div>
      </div>
    </div>
    <div class="abs cx" id="s3-lab" style="top:1710px"><span class="chip" id="s3-chip" style="background:rgba(77,163,255,.16); color:#cfe5ff; font-size:40px; font-weight:700">Cardápio</span></div>
    <div class="abs cx" id="s3-ex" style="top:1810px; font-size:28px; color:var(--soft-d)">Placa e tela de exemplo</div>
  </section>
  <section class="scene" id="s4" style="background:#000">
    <div class="abs" style="left:-100px; top:300px; width:1280px; height:1100px; background:radial-gradient(closest-side, rgba(10,102,232,.4), transparent)"></div>
    <div class="abs cx serif" id="s4-t" style="top:640px; font-size:124px; color:#fff; padding:0 60px">O cliente pede sem <span style="font-style:italic; color:var(--blue-d)">levantar a mão.</span></div>
    <div class="abs cx" id="s4-s" style="top:1160px"><span class="chip" style="background:rgba(77,163,255,.16); color:#cfe5ff">A equipe vê no WhatsApp</span></div>
  </section>
''' + OUTRO(300).replace("__OTITLE__", 'Quer uma <span style="font-style:italic">placa por mesa?</span>').replace("__OSUB__", 'Com a sua logo e o número de cada mesa.<br>A gente monta e conversa pelo WhatsApp.') + TAIL_SVG + "\n<script>" + JS + r'''
const T = { s1: [0, 3.6], s2: [3.6, 6.2], s3: [6.2, 17.0], s4: [17.0, 21.0], out: [21.0, 25.4] };
window.DURATION = 25.4;
const rg = $("s3-rings"); rings(rg, "50%", "55%");
const starts = [7.4, 10.2, 13.0], msgs = ["Mesa 5: ver o cardápio", "Mesa 5: chamar o garçom", "Mesa 5: pedir a conta"], labs = ["Cardápio", "Chamar o garçom", "Pedir a conta"];
window.render = function (t) {
  $("s1").style.opacity = sceneOpacity(t, ...T.s1, 0, 0.12);
  enter($("b1"), t, 0.05, 0.5, 60); enter($("b2"), t, 0.75, 0.5, 60);
  $("s2").style.opacity = sceneOpacity(t, ...T.s2);
  { const p = prog(t, 3.65, 4.3); $("s2-logo").style.opacity = clamp(p * 2); $("s2-logo").style.transform = `scale(${lerp(0.6, 1, outBack(p))})`; }
  enter($("s2-t"), t, 4.05, 0.55, 40);
  $("s3").style.opacity = sceneOpacity(t, ...T.s3);
  enter($("s3-t"), t, 6.25, 0.5, 40); enter($("s3-photo"), t, 6.4, 0.6, 80); enter($("s3-phone"), t, 6.6, 0.6, 100);
   pulse(rg, t, 7.0);
  const idx = t < starts[1] ? 0 : t < starts[2] ? 1 : 2, loc = t - starts[idx];
  $("compose").textContent = msgs[idx];
  $("compose").style.opacity = t >= starts[0] ? clamp(prog(loc, 0, 0.3)) * (1 - prog(loc, 1.75, 1.95)) : 0;
  $("sendbtn").style.transform = `scale(${1 - 0.12 * Math.sin(Math.PI * prog(loc, 1.5, 1.65))})`;
  { const [x, y] = center($("sendbtn"), $("s3-screen")); if (t >= starts[0]) tapAt($("s3-tap"), t, x, y, starts[idx] + 1.5); else $("s3-tap").style.opacity = 0; }
  ["sent1", "sent2", "sent3"].forEach((id, i) => { const at = starts[i] + 1.7; const p = outCubic(prog(t, at, at + 0.3)); $(id).style.opacity = p; $(id).style.transform = `translateY(${(1 - p) * 40}px)`; });
  { const li = $("s3-chip"); li.textContent = labs[idx]; const vis = t >= starts[0] ? Math.min(prog(loc, 0, 0.25), 1 - prog(loc, 2.5, 2.7)) : 0; $("s3-lab").style.opacity = idx === 2 && loc > 2.5 ? 1 : vis; }
  enter($("s3-ex"), t, 7.0, 0.4, 16); 
  $("s4").style.opacity = sceneOpacity(t, ...T.s4);
  enter($("s4-t"), t, 17.1, 0.55, 40); enter($("s4-s"), t, 17.9, 0.45, 24);
''' + OUTRO_JS(21.0) + "};\n" + READY + "</script>\n</div>\n</body>\n</html>\n"
B = B.replace("</div>\n<svg width", "<svg width", 1)
open("mesa-b/index.html", "w").write(B)
print("ok")
