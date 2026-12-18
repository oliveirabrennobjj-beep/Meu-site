// Roteiro visual: planos de câmera e o estado do mundo a cada instante.
import * as THREE from "three";
import { T, STEPS, poleOn, DURATION_S } from "./timeline";
import { World } from "./world";
import { POSE0, type MonsterPose } from "./monster";
import { Card, kidTex, avoTex, dogTex, kidCloseTex, avoCloseTex, KID_CLOSE, AVO_CLOSE } from "./cards";

type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type Shot = { from: number; name: string; cam: (t: number, u: number) => Cam; pov?: boolean };

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x: number) => { const t = clamp(x); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const L3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));
/** glide entre duas câmeras ao longo do plano (u = 0..1) */
const glide = (a: Cam, b: Cam, k = 1) => (_t: number, u: number): Cam => {
  const e = ease(u * k);
  return { pos: L3(a.pos, b.pos, e), look: L3(a.look, b.look, e), fov: lerp(a.fov, b.fov, e), roll: lerp(a.roll ?? 0, b.roll ?? 0, e) };
};
const FY = 3.3; // piso da sala
export const OUR_WIN: V3 = [7.5, 4.85, 0];

// ---------------- planos ----------------
const C = (pos: V3, look: V3, fov = 45, roll = 0): Cam => ({ pos, look, fov, roll });
export const SHOTS: Shot[] = [
  // 1. gancho: rua à noite, poste 13 em primeiro plano
  { from: 0, name: "rua", cam: glide(C([-0.6, 1.5, 13], [3.2, 5.2, -5], 52, -2), C([0.4, 2.1, 6.5], [3.6, 6.4, -3], 46, -1)) },
  // 2. aérea: as janelas vão apagando
  { from: T.ninguem - 0.1, name: "aerea", cam: glide(C([-16, 24, 26], [2, 0, -22], 46, 0), C([-12, 21, 16], [2, 0, -30], 44, 0)) },
  // 3. sala: o menino na janela
  { from: T.euTinha - 0.1, name: "sala", cam: glide(C([13.4, 4.75, 2.9], [8.4, 4.55, -0.2], 44, 0), C([12.4, 4.7, 2.3], [8.3, 4.6, -0.1], 40, 0)) },
  // 4. uma, duas, três: cortes cada vez mais perto do poste
  { from: T.uma - 0.08, name: "p1", cam: glide(C([-0.8, 1.2, 5.5], [3.8, 6.2, -2.2], 50, 3), C([-0.4, 1.3, 4.8], [3.8, 6.4, -2.2], 47, 3)) },
  { from: T.duas - 0.08, name: "p2", cam: glide(C([0.8, 5.4, 2.4], [3.6, 7.5, -2.2], 42, -3), C([1.1, 5.6, 1.9], [3.6, 7.5, -2.2], 39, -3)) },
  { from: T.tres - 0.08, name: "p3", cam: glide(C([2.1, 6.9, 0.2], [4.0, 7.3, -2.2], 40, 4), C([2.4, 7.0, -0.3], [4.1, 7.25, -2.2], 36, 4)) },
  // 5. a avó apaga a luz, fecha a cortina
  { from: T.apagou - 0.1, name: "apaga", cam: glide(C([15.7, 5.4, 3.3], [8.7, 4.3, -1.3], 50, 0), C([15.3, 5.3, 3.0], [8.6, 4.4, -1.0], 46, 0)) },
  // 5b. os dois no canto
  { from: T.puxou - 0.1, name: "canto", cam: glide(C([10.2, 4.7, -1.6], [14.6, 4.0, 2.8], 46, 0), C([10.8, 4.6, -1.0], [14.6, 4.0, 2.8], 42, 0)) },
  // 6. o cachorro do vizinho para de latir
  { from: T.laFora - 0.1, name: "cachorro", cam: glide(C([2.7, 0.8, 9.9], [6.4, 0.6, 7.2], 40, 0), C([2.4, 0.9, 10.2], [6.4, 0.6, 7.2], 36, 0)) },
  { from: T.todos - 0.1, name: "ruaVazia", cam: glide(C([1.0, 1.6, 15], [0, 1.6, -20], 50, 0), C([0.6, 4.2, 18], [0, 1.0, -30], 52, 0)) },
  // 7. os passos: o copo treme
  { from: T.passos - 0.1, name: "copo", cam: glide(C([10.95, FY + 0.95, 2.35], [10.45, FY + 0.82, 1.55], 38, 0), C([10.85, FY + 0.92, 2.2], [10.45, FY + 0.82, 1.55], 33, 0)) },
  // 8. a avó sussurra (close)
  { from: T.sussurrou - 0.1, name: "avoClose", cam: glide(C([13.2, 4.95, 1.2], [14.9, 4.9, 2.4], 34, 0), C([13.5, 4.95, 1.45], [14.9, 4.9, 2.4], 30, 0)) },
  // 9. o menino olha (close na fresta)
  { from: T.masEu - 0.1, name: "kidClose", cam: glide(C([9.4, 4.4, 1.7], [8.25, 4.38, 0.65], 34, 0), C([9.2, 4.4, 1.5], [8.25, 4.38, 0.65], 30, 0)) },
  // 10. POV pela fresta: a coisa andando no meio da rua
  { from: T.fresta - 0.1, name: "pov1", pov: true, cam: glide(C([7.3, 4.85, 0.3], [0.3, 4.6, -41], 34, 0), C([7.3, 4.85, 0.3], [0.3, 5.2, -27], 28, 0)) },
  // 11. ela encosta a cabeça na janela de uma casa
  { from: T.parava - 0.1, name: "escuta", cam: glide(C([4.2, 0.9, -11.2], [-6.2, 4.4, -19], 54, 0), C([3.2, 1.1, -12.8], [-6.5, 4.7, -19], 44, 0)) },
  // 12. a casa do seu Tião, TV ligada
  { from: T.tiao - 0.1, name: "tiao", cam: glide(C([3.0, 3.6, 4.5], [-7.4, 4.8, -4], 40, 0), C([1.6, 4.0, 1.8], [-7.4, 4.8, -4], 32, 0)) },
  // 13. o braço entra pela janela
  { from: T.enfiou - 0.1, name: "braco", cam: glide(C([3.4, 2.2, 6.5], [-5.0, 5.2, -3.6], 46, 0), C([2.8, 2.4, 5.6], [-5.2, 5.0, -3.8], 42, 0)) },
  // 14. ela virou e veio (POV)
  { from: T.virou - 0.1, name: "pov2", pov: true, cam: glide(C([7.62, 4.85, 0.05], [-3, 5.6, -3.4], 48, 0), C([7.62, 4.85, 0.05], [2, 5.2, -1.2], 50, 0)) },
  // 15. a cara no vidro (POV)
  { from: T.encostou - 0.1, name: "pov3", pov: true, cam: glide(C([7.66, 4.86, 0.0], [5.0, 4.86, 0.0], 58, 0), C([7.66, 4.86, 0.0], [5.0, 4.86, 0.0], 50, 0)) },
  // 16. a mão na boca (close)
  { from: T.tapou - 0.1, name: "boca", cam: glide(C([13.15, 4.42, 1.75], [14.3, 4.38, 2.9], 34, 0), C([13.3, 4.42, 1.9], [14.3, 4.38, 2.9], 30, 0)) },
  // 17. o celular toca
  { from: T.celular - 0.1, name: "celular", cam: glide(C([12.3, 4.7, 0.2], [10.6, FY + 0.8, 1.8], 44, 0), C([11.8, 4.5, 0.6], [10.7, FY + 0.78, 1.85], 36, 0)) },
  // 18. o visor (tela em cima do plano escuro)
  { from: T.visor - 0.1, name: "visor", cam: glide(C([11.0, FY + 1.1, 1.95], [10.75, FY + 0.76, 1.85], 36, 0), C([10.95, FY + 1.05, 1.92], [10.75, FY + 0.76, 1.85], 32, 0)) },
  // 19. de fora: a coisa esperando na nossa janela
  { from: T.atendia - 0.1, name: "fora", cam: glide(C([-2.6, 1.5, 9.5], [6.4, 4.6, 0], 50, 0), C([-1.6, 1.7, 7.4], [6.4, 4.8, 0], 46, 0)) },
];
export const shotAt = (t: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].from) i++;
  const to = i + 1 < SHOTS.length ? SHOTS[i + 1].from : DURATION_S;
  return { i, shot: SHOTS[i], u: clamp((t - SHOTS[i].from) / (to - SHOTS[i].from)) };
};

// ---------------- monstro ----------------
const headWorld = new THREE.Vector3();
/** ajusta posição e agachamento para a cabeça chegar no alvo */
const placeHead = (w: World, p: MonsterPose, target: V3): MonsterPose => {
  const m = w.monster;
  let lo = 0, hi = 2, q = { ...p };
  for (let k = 0; k < 14; k++) {
    const c = (lo + hi) / 2;
    q = { ...p, pos: [0, 0, 0], crouch: c };
    m.pose(q);
    m.root.updateMatrixWorld(true);
    m.head.localToWorld(headWorld.set(0, 0.5, 0));
    if (headWorld.y > target[1]) lo = c; else hi = c;
  }
  return { ...q, pos: [target[0] - headWorld.x, 0, target[2] - headWorld.z] };
};

const mix = (a: MonsterPose, b: MonsterPose, k: number): MonsterPose => {
  const out = { ...a } as MonsterPose;
  for (const key of Object.keys(a) as (keyof MonsterPose)[]) {
    const va = a[key], vb = b[key];
    if (Array.isArray(va)) (out as Record<string, unknown>)[key] = L3(va as V3, vb as V3, k);
    else (out as Record<string, unknown>)[key] = lerp(va as number, vb as number, k);
  }
  return out;
};

const monsterAt = (w: World, t: number): MonsterPose | null => {
  if (t < T.fresta - 0.2) return null;
  const walkPose = (from: V3, to: V3, a: number, b: number, heading: number, extra: Partial<MonsterPose> = {}): MonsterPose => {
    const k = clamp((t - a) / (b - a));
    return { ...POSE0, pos: L3(from, to, k), heading, walk: (t - a) / 2.1, walking: 1, bend: 0.12, ...extra };
  };
  const lean = (target: V3, heading: number, extra: Partial<MonsterPose> = {}) =>
    placeHead(w, { ...POSE0, heading, bend: 1.05, ...extra }, target);
  const leanWin = w.leanWin;
  const L1 = lean([leanWin[0] + 0.75, leanWin[1], leanWin[2]], -Math.PI / 2, { headTilt: 0.45 * seg(t, T.escutando, T.escutando + 0.8) });
  const tiaoPose = lean([-6.0, 5.6, -4.0], -Math.PI / 2, { bend: 0.95, reachR: seg(t, T.enfiou + 0.1, T.enfiou + 1.2), headPitch: 0.1 });
  const ourPose = lean([5.9, 4.86, 0.0], Math.PI / 2, { bend: 1.1, smile: seg(t, T.sorriu, T.sorriu + 0.35), eyes: 1 + 1.4 * seg(t, T.sorriu, T.sorriu + 0.3) });
  // 1) andando pelo meio da rua
  if (t < T.parava) return walkPose([0.4, 0, -37], [0.2, 0, -26], T.fresta - 0.2, T.parava, 0);
  // 2) vai até a janela e encosta a cabeça
  if (t < T.tiao) {
    const w0 = walkPose([0.2, 0, -26], [L1.pos[0], 0, L1.pos[2]], T.parava, T.parava + 1.4, -Math.PI / 2 * seg(t, T.parava, T.parava + 1.2));
    return mix(w0, L1, seg(t, T.parava + 0.9, T.parava + 1.9));
  }
  // 3) segue para a casa do seu Tião
  if (t < T.enfiou) {
    const w0 = walkPose([L1.pos[0], 0, L1.pos[2]], [tiaoPose.pos[0], 0, tiaoPose.pos[2]], T.tiao, T.enfiou - 0.3, -Math.PI / 2 + 0.9 * Math.sin(Math.PI * clamp((t - T.tiao) / (T.enfiou - T.tiao))));
    return mix(L1, w0, seg(t, T.tiao, T.tiao + 0.6));
  }
  // 4) enfia o braço; 5) vira a cabeça para nós
  if (t < T.veio) {
    const back = seg(t, T.virou + 0.6, T.veio);
    return { ...tiaoPose, reachR: tiaoPose.reachR * (1 - back), headYaw: Math.PI * 0.95 * seg(t, T.virou, T.virou + 0.7) };
  }
  // 6) atravessa a rua até a nossa janela
  if (t < T.encostou - 0.1) {
    const k = seg(t, T.veio, T.encostou - 0.2);
    const w0 = walkPose([tiaoPose.pos[0], 0, tiaoPose.pos[2]], [ourPose.pos[0] - 1.2, 0, ourPose.pos[2] - 0.6], T.veio, T.encostou - 0.3, Math.PI / 2, { bend: 0.3 });
    const p0 = mix({ ...tiaoPose, headYaw: Math.PI * 0.95, reachR: 0 }, { ...w0, headYaw: 0 }, seg(t, T.veio, T.veio + 0.6));
    return mix(p0, { ...ourPose, smile: 0, eyes: 1 }, ease((k - 0.75) / 0.25));
  }
  return ourPose;
};

// ---------------- personagens ----------------
const WARM = new THREE.Color(1.0, 0.9, 0.78), NIGHT = new THREE.Color(0.34, 0.38, 0.62), PHONE = new THREE.Color(0.66, 0.72, 0.92), STREET = new THREE.Color(0.85, 0.74, 0.62);
export class Cast {
  kid = new Card();
  avo = new Card();
  dog = new Card();
  kidC = new Card(KID_CLOSE, false);
  faceLight = new THREE.PointLight("#b9c6ff", 0, 3.5, 2);
  avoC = new Card(AVO_CLOSE, false);
  constructor(parent: THREE.Object3D) {
    for (const c of [this.kid, this.avo, this.dog, this.kidC, this.avoC]) c.add(parent);
    this.faceLight.position.set(7.35, 5.3, 0.5);
    parent.add(this.faceLight);
  }
  update(t: number, cam: THREE.Vector3, shotName: string) {
    const lampOn = t < T.apagou + 0.05;
    const phoneOn = t >= T.celular + 0.4;
    const tint = lampOn ? WARM : phoneOn ? PHONE.clone().multiplyScalar(0.9 + 0.1 * Math.sin(t * 20)) : NIGHT;
    const blink = (seed: number) => ((t * 1.7 + seed) % 3.1 < 0.12 ? 1 : 0);
    // menino
    const corner = t >= T.puxou + 0.2;
    const kidPos: V3 = t >= T.masEu - 0.1 && t < T.fresta ? [8.2, FY, 0.65] : corner ? [14.3, FY, 2.9] : [8.6, FY, 0.95];
    const kidExpr = t < T.apagou ? "neutral" : t < T.masEu ? "nervous" : t < T.fresta ? "stern" : "shock";
    const kidLook = t < T.apagou ? -0.8 : t < T.fresta && t >= T.masEu ? -1 : 0.4;
    const close = shotName === "kidClose" || shotName === "boca";
    this.kid.set(kidTex({ expr: kidExpr, look: kidLook, blink: blink(0.3) }, `${kidExpr}${kidLook}${blink(0.3)}`), kidPos, cam, tint, t >= T.euTinha - 0.2 && !close);
    const mao = shotName === "boca";
    this.kidC.set(kidCloseTex({ expr: mao ? "shock" : kidExpr, look: kidLook, blink: mao ? 0 : blink(0.3) }, `${mao}${kidExpr}${kidLook}${blink(0.3)}`, mao), kidPos, cam, tint, close);
    // avó
    const toCurtain = seg(t, T.apagou + 0.3, T.cortina - 0.1);
    const avoPos: V3 = corner ? [14.9, FY, 2.4] : [lerp(9.7, 8.35, toCurtain), FY, lerp(-2.3, -0.95, toCurtain)];
    const avoExpr = t < T.apagou ? "neutral" : t < T.puxou ? "stern" : t < T.sussurrou ? "nervous" : t < T.masEu ? "stern" : "nervous";
    const aClose = shotName === "avoClose";
    this.avo.set(avoTex({ expr: avoExpr, look: corner ? -0.5 : 0, blink: blink(1.1) }, `${avoExpr}${corner}${blink(1.1)}`), avoPos, cam, tint, t >= T.euTinha - 0.2 && !aClose);
    this.avoC.set(avoCloseTex({ expr: avoExpr, look: -0.6, blink: blink(1.1) }, `${avoExpr}${blink(1.1)}`), avoPos, cam, tint, aClose);
    // cachorro do vizinho
    const latindo = t < T.pararam + 0.15 && Math.floor((t - T.laFora) * 3.2) % 2 === 0;
    this.dog.set(dogTex(latindo), [6.4, 0.1, 7.2], cam, STREET, shotName === "cachorro" || shotName === "ruaVazia");
  }
}

// ---------------- mundo a cada instante ----------------
const camTmp = new THREE.Vector3();
export const applyWorld = (w: World, cast: Cast, t: number, cam: THREE.PerspectiveCamera) => {
  const { shot, u } = shotAt(t);
  // monstro (antes da câmera: os planos POV seguem a cabeça dele)
  const mp = monsterAt(w, t);
  w.monster.root.visible = !!mp;
  if (mp) w.monster.pose(mp);
  // câmera + tremor nos passos
  const c = shot.cam(t, u);
  if (mp && (shot.name === "pov1" || shot.name === "pov2")) {
    w.monster.root.updateMatrixWorld(true);
    w.monster.head.localToWorld(headWorld.set(0, shot.name === "pov1" ? -1.2 : 0.2, 0));
    c.look = L3(c.look, [headWorld.x, headWorld.y, headWorld.z], 0.85);
  }
  let shake = 0;
  for (const s of STEPS) if (t >= s && t < s + 0.4) shake = Math.max(shake, Math.exp(-(t - s) * 9) * (shot.name.startsWith("pov") ? 0.03 : 0.02));
  if (shot.name === "pov3") shake += 0.05 * Math.exp(-(t - T.sorriu) * 6) * (t >= T.sorriu ? 1 : 0);
  const sx = shake * Math.sin(t * 91), sy = shake * Math.cos(t * 77);
  cam.position.set(c.pos[0] + sx, c.pos[1] + sy, c.pos[2]);
  camTmp.set(...c.look);
  cam.up.set(0, 1, 0);
  cam.lookAt(camTmp);
  cam.rotateZ(((c.roll ?? 0) * Math.PI) / 180);
  cam.fov = c.fov;
  cam.near = shot.name === "copo" || shot.name === "visor" ? 0.02 : 0.08;
  cam.far = 900;
  cam.updateProjectionMatrix();
  // luzes
  const lamp = t < T.apagou + 0.05;
  w.lamp.intensity = lamp ? 9 : 0;
  w.lampShade.emissive.set(lamp ? "#ffcf8a" : "#000000");
  const pole = poleOn(t);
  w.pole13.intensity = pole ? 50 : 0;
  w.pole13Bulb.color.setRGB(pole ? 3.2 : 0.05, pole ? 2.1 : 0.05, pole ? 1.0 : 0.06);
  w.pole13Pool.opacity = pole ? 0.32 : 0;
  w.setWindows(t);
  const tv = t < T.apagouTv;
  w.tvMat.map = tv ? w.tvTex.on : w.tvTex.empty;
  const fl = 0.75 + 0.25 * Math.sin(t * 13) * Math.sin(t * 5.3);
  w.tvMat.color.setRGB(tv ? fl : 0.03, tv ? fl : 0.03, tv ? fl * 1.1 : 0.05);
  // celular tocando
  const ring = t >= T.celular + 0.4;
  w.phone.intensity = ring ? 2.6 * (0.8 + 0.2 * Math.sin(t * 18)) : 0;
  w.phoneScreen.color.set(ring ? "#dfe9ff" : "#05060a");
  const vib = ring && (t * 2.2) % 1 < 0.55 ? 0.004 * Math.sin(t * 140) : 0;
  w.phoneMesh.position.x = 10.75 + vib;
  // cortina
  w.setCurtains(1 - seg(t, T.cortina, T.cortina + 0.6), 0.12);
  // copo: pula e faz ondinha a cada passo
  let jump = 0, rip = -1;
  for (const s of STEPS) if (t >= s && t < s + 0.6) { jump = Math.max(jump, 0.012 * Math.exp(-(t - s) * 12) * Math.abs(Math.sin((t - s) * 40))); rip = t - s; }
  w.glass.position.y = 3.3 + 0.75 + jump;
  w.ripple.visible = rip >= 0;
  if (rip >= 0) { w.ripple.scale.setScalar(0.6 + rip * 2.2); (w.ripple.material as THREE.MeshBasicMaterial).opacity = 1 - rip / 0.6; }
  // personagens
  cast.update(t, cam.position, shot.name);
  cast.faceLight.intensity = shot.name === "pov3" ? 2.2 : 0;
  return shot;
};
