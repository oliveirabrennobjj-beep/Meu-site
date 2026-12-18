// "O Poste 13" — Contos da Madrugada. Mundo 3D toon (three.js) com personagens 2D, contorno de tinta,
// legenda palavra por palavra, sons sintetizados e a narração.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Img, Sequence, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { loadFont } from "@remotion/fonts";
import { InkPass, NOINK, noInkFallback } from "./ink";
import { World } from "./world";
import { Cast, applyWorld, shotAt } from "./story";
import { FPS, T, WORDS, RED, STEPS, FLICKERS, DURATION_S } from "./timeline";

loadFont({ family: "Montserrat", url: staticFile("fonts/montserrat.woff2"), weight: "100 900" });
const FONT = "Montserrat, sans-serif";

const rnd = (() => { let s = 3; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const WIN_TIMES = {
  g: Array.from({ length: 6 }, () => [T.ninguem + 0.3 + rnd() * (T.luzAcesa - T.ninguem), T.euTinha - 0.2, T.uma + rnd() * (T.apagou + 1.0 - T.uma)] as [number, number, number]),
  last: [T.naoAparece + 0.35, T.euTinha - 0.2, T.apagou + 0.6] as [number, number, number],
};

type Post = { ink?: boolean; bloom?: boolean; composer?: boolean; cam?: { pos: [number, number, number]; look: [number, number, number]; fov: number } };
const post = () => ({ ink: true, bloom: true, composer: true, ...((getInputProps() as { post?: Post }).post ?? {}) });

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const { camera, scene, gl, size } = useThree();
  const world = useMemo(() => new World(WIN_TIMES), []);
  const cast = useMemo(() => new Cast(world.root), [world]);
  const on = useMemo(post, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.7, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.65 }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  // composer montado à mão (o <EffectComposer> do @react-three/postprocessing sai preto no render do Remotion)
  const composer = useMemo(() => {
    if (!on.composer) return null;
    const c = new EffectComposer(gl, { multisampling: 0, frameBufferType: THREE.HalfFloatType });
    c.addPass(new RenderPass(scene, camera));
    if (on.ink) c.addPass(fx.ink);
    c.addPass(new EffectPass(camera, ...(on.bloom ? [fx.bloom, fx.tone] : [fx.tone])));
    return c;
  }, [gl, scene, camera, fx, on]);
  useEffect(() => { composer?.setSize(size.width, size.height); }, [composer, size.width, size.height]);
  useFrame(() => { if (composer) composer.render(); else gl.render(scene, camera); }, 1);
  useEffect(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFShadowMap;
    scene.fog = new THREE.Fog("#2a2850", 28, 150);
  }, [gl, scene]);
  if (!scene.fog) scene.fog = new THREE.Fog("#2a2850", 28, 150);
  const cam = camera as THREE.PerspectiveCamera;
  cam.layers.enable(NOINK);
  const shot = applyWorld(world, cast, t, cam);
  if (on.cam) { // só para conferir planos nos stills
    cam.position.set(...on.cam.pos); cam.lookAt(new THREE.Vector3(...on.cam.look)); cam.fov = on.cam.fov; cam.near = 0.05; cam.updateProjectionMatrix();
  }
  const fog = scene.fog as THREE.Fog;
  const inside = ["sala", "apaga", "canto", "copo", "avoClose", "kidClose", "boca", "celular", "visor"].includes(shot.name);
  fog.near = inside ? 60 : 28;
  fog.far = inside ? 400 : 150;
  noInkFallback(world.root);
  return (
    <>
      <primitive object={world.root} dispose={null} />
    </>
  );
};

// ---------------- legenda ----------------
type Page = { words: typeof WORDS; s: number; e: number };
const PAGES: Page[] = (() => {
  const out: Page[] = [];
  let cur: typeof WORDS = [];
  for (const w of WORDS) {
    cur.push(w);
    const len = cur.map((x) => x.t).join(" ").length;
    if (/[.,?!:]$/.test(w.t) || cur.length >= 3 || len > 14) { out.push({ words: cur, s: cur[0].s, e: w.e }); cur = []; }
  }
  if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e });
  return out;
})();
const clean = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");

const Captions: React.FC<{ t: number; top: number }> = ({ t, top }) => {
  if (t >= T.atendia - 0.05) return null;
  const i = PAGES.findIndex((p, k) => t >= p.s - 0.05 && t < (PAGES[k + 1]?.s ?? p.e + 0.5) - 0.05);
  if (i < 0) return null;
  const p = PAGES[i];
  const pop = Math.min(1, (t - p.s + 0.05) / 0.12);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 22px",
      fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 1.08, textAlign: "center", transform: `scale(${0.86 + 0.14 * pop})` }}>
      {p.words.map((w, k) => {
        const red = RED.has(clean(w.t));
        const spoken = t >= w.s - 0.04;
        return (
          <span key={k} style={{ color: red ? "#ff2b2b" : "#ffffff", opacity: spoken ? 1 : 0.0, WebkitTextStroke: "14px #000", paintOrder: "stroke fill",
            textShadow: "0 10px 22px rgba(0,0,0,0.55)" }}>{w.t.replace(/[,:]$/, "")}</span>
        );
      })}
    </div>
  );
};

// ---------------- sobreposições ----------------
const Fresta: React.FC<{ w: number }> = ({ w }) => {
  const cloth = "repeating-linear-gradient(90deg, #2a070c 0px, #4a0d16 26px, #2a070c 52px)";
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: w, background: cloth, boxShadow: "18px 0 40px 10px rgba(0,0,0,0.85)" }} />
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: w, background: cloth, boxShadow: "-18px 0 40px 10px rgba(0,0,0,0.85)" }} />
    </AbsoluteFill>
  );
};

const Phone: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.min(1, (t - T.visor + 0.1) / 0.25);
  const vib = (t * 2.2) % 1 < 0.55 ? 6 * Math.sin(t * 120) : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${0.55 * k})` }}>
      <div style={{ width: 600, height: 1080, borderRadius: 70, background: "linear-gradient(180deg,#1c2238,#0a0c16)", border: "14px solid #050507",
        boxShadow: "0 0 120px rgba(160,190,255,0.35)", transform: `translateX(${vib}px) scale(${0.85 + 0.15 * k})`, opacity: k,
        display: "flex", flexDirection: "column", alignItems: "center", fontFamily: FONT, color: "#fff" }}>
        <div style={{ marginTop: 150, fontSize: 40, fontWeight: 600, opacity: 0.75 }}>chamando…</div>
        <div style={{ marginTop: 60, width: 230, height: 230, borderRadius: 999, background: "#3b4a6b", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 120, fontWeight: 900 }}>T</div>
        <div style={{ marginTop: 50, fontSize: 84, fontWeight: 900 }}>Seu Tião</div>
        <div style={{ marginTop: 12, fontSize: 36, opacity: 0.6 }}>vizinho</div>
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", gap: 170, marginBottom: 130 }}>
          <div style={{ width: 140, height: 140, borderRadius: 999, background: "#e5383b", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 70 }}>✕</div>
          <div style={{ width: 140, height: 140, borderRadius: 999, background: "#2fbf5b", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 70 }}>✆</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Pergunta: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.min(1, (t - T.atendia) / 0.3);
  const k2 = Math.min(1, Math.max(0, (t - T.comenta) / 0.3));
  const k3 = Math.min(1, Math.max(0, (t - T.parte) / 0.3));
  const box = { fontFamily: FONT, fontWeight: 900, color: "#fff", WebkitTextStroke: "12px #000", paintOrder: "stroke fill" } as const;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ ...box, marginTop: 230, fontSize: 96, textAlign: "center", lineHeight: 1.05, opacity: k, transform: `scale(${0.8 + 0.2 * k})` }}>
        VOCÊ <span style={{ color: "#2fdc6a" }}>ATENDIA</span>
        <br />OU <span style={{ color: "#ff2b2b" }}>DEIXAVA<br />TOCAR?</span>
      </div>
      <div style={{ ...box, position: "absolute", top: 1240, fontSize: 70, opacity: k2, transform: `translateY(${(1 - k2) * 40}px)` }}>COMENTA AÍ 👇</div>
      <div style={{ position: "absolute", top: 1380, fontFamily: FONT, fontWeight: 900, fontSize: 54, color: "#111", background: "#ffd60a", padding: "12px 34px", borderRadius: 20, opacity: k3, transform: `rotate(-3deg) scale(${0.8 + 0.2 * k3})` }}>PARTE 2 AMANHÃ</div>
    </AbsoluteFill>
  );
};

const Curso: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.min(1, (t - T.curso) / 0.35);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(5,4,12,${0.72 * k})` }}>
      <div style={{ opacity: k, transform: `scale(${0.85 + 0.15 * k})`, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: "#fff" }}>
        <Img src={staticFile("logo.png")} style={{ width: 220, height: 220, borderRadius: 999, border: "8px solid #fff" }} />
        <div style={{ marginTop: 50, fontSize: 86, lineHeight: 1.05, WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>QUER FAZER<br />VÍDEOS ASSIM?</div>
        <div style={{ marginTop: 50, display: "inline-block", fontSize: 72, color: "#111", background: "#ffd60a", padding: "18px 44px", borderRadius: 26 }}>👆 LINK NA BIO</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- som ----------------
const at = (s: number) => Math.max(0, Math.round(s * FPS));
const Sfx: React.FC<{ s: number; src: string; vol: number; dur?: number }> = ({ s, src, vol, dur }) => (
  <Sequence from={at(s)} durationInFrames={dur ? at(dur) : undefined} layout="none">
    <Audio src={staticFile(src)} volume={vol} />
  </Sequence>
);
const Sound: React.FC = () => (
  <>
    <Audio src={staticFile("narracao.mp3")} volume={1} />
    <Sfx s={0} src="sfx/drone.mp3" vol={0.32} />
    <Sfx s={60.5} src="sfx/drone.mp3" vol={0.32} />
    {[0, 6, 12, 18].map((s) => <Sfx key={s} s={s} src="sfx/grilos.wav" vol={0.05} dur={Math.min(6, T.pararam + 0.3 - s)} />)}
    {FLICKERS.map(([s], i) => <Sfx key={`z${i}`} s={s} src="sfx/zap.wav" vol={0.35} />)}
    <Sfx s={T.laFora - 0.1} src="sfx/latido.wav" vol={0.4} />
    {STEPS.map((s, i) => <Sfx key={`p${i}`} s={s} src="sfx/passo.wav" vol={0.85} />)}
    <Sfx s={T.sussurrou} src="sfx/coracao.mp3" vol={0.5} />
    <Sfx s={T.sussurrou + 4} src="sfx/coracao.mp3" vol={0.5} dur={T.fresta - T.sussurrou - 4} />
    <Sfx s={T.sorriu - 2.0} src="sfx/riser.mp3" vol={0.5} />
    <Sfx s={T.sorriu} src="sfx/susto.wav" vol={0.75} />
    <Sfx s={T.tapou} src="sfx/coracao.mp3" vol={0.55} />
    {[0, 3, 6].map((d) => <Sfx key={`r${d}`} s={T.celular + 0.4 + d} src="sfx/toque.wav" vol={0.4} dur={Math.min(3, T.curso - T.celular - 0.4 - d)} />)}
    {[0, 1.1, 2.2, 3.3].map((d) => <Sfx key={`v${d}`} s={T.celular + 0.4 + d} src="sfx/vibrar.mp3" vol={0.35} />)}
    {[T.ninguem, T.euTinha, T.laFora, T.fresta, T.tiao].map((s, i) => <Sfx key={`w${i}`} s={s - 0.25} src="sfx/whoosh.wav" vol={0.12} />)}
  </>
);

export const Poste13: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const { shot } = shotAt(t);
  const flash = t >= T.sorriu && t < T.sorriu + 0.25 ? 1 - (t - T.sorriu) / 0.25 : 0;
  const fadeIn = Math.min(1, t / 0.25);
  return (
    <AbsoluteFill style={{ background: "#05040a" }}>
      <AbsoluteFill style={{ opacity: fadeIn }}>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.08, far: 900 }}>
          <Scene />
        </ThreeCanvas>
      </AbsoluteFill>
      {shot.pov && <Fresta w={shot.name === "pov3" ? 200 : 330} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(4,2,12,0.75) 100%)" }} />
      {flash > 0 && <AbsoluteFill style={{ background: "#ff1e2d", opacity: 0.45 * flash, mixBlendMode: "screen" }} />}
      {t < 3.2 && (
        <div style={{ position: "absolute", left: 40, top: 70, display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, (3.2 - t) / 0.4) }}>
          <Img src={staticFile("logo.png")} style={{ width: 110, height: 110, borderRadius: 999, border: "5px solid #fff" }} />
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, lineHeight: 1, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill" }}>CONTOS DA<br /><span style={{ color: "#b48cff" }}>MADRUGADA</span></div>
        </div>
      )}
      {shot.name === "visor" && <Phone t={t} />}
      {t >= T.atendia && t < T.curso && <Pergunta t={t} />}
      {t >= T.curso && <Curso t={t} />}
      <Captions t={t} top={shot.name === "pov3" ? 1600 : 1180} />
      <Sound />
    </AbsoluteFill>
  );
};

export const TOTAL_FRAMES = Math.round(DURATION_S * FPS);
