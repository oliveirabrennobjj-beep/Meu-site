// Personagens 2D (toon.ts) desenhados em canvas e colados em cartões que olham para a câmera.
import * as THREE from "three";
import { Pen, bodyFront, INK, SKINS, type Outfit, type FrontOpts, mul } from "./toon";
import { NOINK } from "./ink";

export const SU = 0.00216; // metros por unidade de desenho (1000 = 2,16 m)

export const KID: Outfit = { jacket: "#e0a526", pants: "#2f3a5a", boots: "#f1ede4", hat: "hair", hair: "#2a1d18", build: "kid", skin: SKINS[1] };
export const AVO: Outfit = { jacket: "#6b5a8a", pants: "#3b3f52", boots: "#3a2a22", hat: "hair", hair: "#d2d2da", dress: "#4f7a66", skin: SKINS[2] };

type Region = { x0: number; y0: number; x1: number; y1: number; K: number };
const FULL: Region = { x0: 0, y0: 0, x1: 600, y1: 1000, K: 2 };

const texCache = new Map<string, THREE.CanvasTexture>();
const draw = (key: string, r: Region, fn: (p: Pen) => void) => {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = Math.round((r.x1 - r.x0) * r.K);
  c.height = Math.round((r.y1 - r.y0) * r.K);
  const g = c.getContext("2d")!;
  g.setTransform(r.K, 0, 0, r.K, -r.x0 * r.K, -r.y0 * r.K);
  fn(new Pen(g));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  texCache.set(key, t);
  return t;
};

/** óculos da avó por cima do rosto (cabeça adulta: centro ~ (300, 309), olhos a ±31) */
const oculos = (p: Pen) => {
  for (const s of [-1, 1]) p.ell(300 + s * 31, 309, 22, 18, null, 4.5);
  p.stroke([[300 - 9, 306], [300 + 9, 306]], 4.5);
};
/** mão da avó tapando a boca do menino (cabeça de criança: centro ~ (300, 480)) */
const maoNaBoca = (p: Pen) => {
  p.line([[640, 700], [470, 600], [360, 545]], "#6b5a8a", 46);
  p.ell(318, 528, 56, 38, "#f0cfb0", 7, 0, 360, -12);
  for (let i = 0; i < 4; i++) p.stroke([[285 + i * 22, 506 + i * 2], [276 + i * 22, 540 + i * 3]], 3.5, mul("#f0cfb0", [0.75, 0.68, 0.66]));
};

/** cachorro caramelo de lado (olhando para a esquerda), patas em y = 975 */
const cachorro = (p: Pen, latindo: boolean) => {
  const C = "#c98a4b", D = "#9c6531";
  const x = 300, y = 975;
  // rabo
  p.line(latindo ? [[x + 150, y - 210], [x + 200, y - 290], [x + 230, y - 330]] : [[x + 150, y - 190], [x + 195, y - 150], [x + 215, y - 120]], C, 18);
  // patas de trás
  for (const dx of [110, 80]) p.line([[x + dx, y - 160], [x + dx + 6, y - 5]], dx === 80 ? D : C, 22);
  // corpo
  p.ell(x + 40, y - 200, 135, 72, C, 9);
  // patas da frente
  for (const dx of [-50, -20]) p.line([[x + dx, y - 160], [x + dx - 4, y - 5]], dx === -20 ? D : C, 22);
  // cabeça
  const hx = x - 110, hy = latindo ? y - 330 : y - 300;
  p.ell(hx, hy, 70, 62, C, 9);
  p.ell(hx - 62, hy + 18, 44, latindo ? 26 : 30, C, 8); // focinho
  p.dot(hx - 102, hy + 6, 11); // nariz
  // orelha
  if (latindo) p.poly([[hx + 10, hy - 50], [hx + 50, hy - 110], [hx + 52, hy - 30]], D, 8);
  else p.poly([[hx + 20, hy - 40], [hx + 80, hy - 10], [hx + 40, hy + 30]], D, 8);
  // olho
  if (latindo) p.ell(hx - 14, hy - 14, 9, 11, INK, 0);
  else { p.ell(hx - 14, hy - 12, 14, 14, "#ffffff", 4); p.dot(hx - 20, hy - 12, 6); }
  // boca
  if (latindo) {
    p.poly([[hx - 105, hy + 34], [hx - 30, hy + 30], [hx - 95, hy + 78]], "#5a1e28", 6);
    p.ell(hx - 70, hy + 58, 14, 8, "#e86e78", 3);
  } else p.stroke([[hx - 100, hy + 38], [hx - 40, hy + 40]], 5);
};

export class Card {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  blob: THREE.Mesh | null = null;
  region: Region;
  constructor(region: Region = FULL, blob = true) {
    this.region = region;
    const w = (region.x1 - region.x0) * SU, h = (region.y1 - region.y0) * SU;
    const g = new THREE.PlaneGeometry(w, h);
    // âncora: ponto (300, 975) do desenho fica na origem do cartão
    g.translate((region.x0 + region.x1) / 2 * SU - 300 * SU, (975 - (region.y0 + region.y1) / 2) * SU, 0);
    this.mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(g, this.mat);
    this.mesh.layers.set(NOINK);
    this.mesh.renderOrder = 2;
    if (blob) {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const x = c.getContext("2d")!;
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(0,0,0,0.6)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = gr;
      x.fillRect(0, 0, 64, 64);
      this.blob = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
      this.blob.rotation.x = -Math.PI / 2;
      this.blob.layers.set(NOINK);
    }
  }
  add(parent: THREE.Object3D) {
    parent.add(this.mesh);
    if (this.blob) parent.add(this.blob);
    return this;
  }
  set(tex: THREE.Texture, pos: [number, number, number], cam: THREE.Vector3, tint: THREE.Color, visible = true) {
    this.mesh.visible = visible;
    if (this.blob) this.blob.visible = visible;
    if (!visible) return;
    if (this.mat.map !== tex) { this.mat.map = tex; this.mat.needsUpdate = true; }
    this.mat.color.copy(tint);
    this.mesh.position.set(...pos);
    this.mesh.rotation.y = Math.atan2(cam.x - pos[0], cam.z - pos[2]);
    if (this.blob) this.blob.position.set(pos[0], pos[1] + 0.012, pos[2]);
  }
}

// ---------------- texturas dos personagens ----------------
export const kidTex = (o: FrontOpts, key: string) => draw(`kid:${key}`, FULL, (p) => bodyFront(p, KID, { seed: 4, mode: "stand", ...o }));
export const avoTex = (o: FrontOpts, key: string) => draw(`avo:${key}`, FULL, (p) => { bodyFront(p, AVO, { seed: 9, mode: "stand", ...o }); oculos(p); });
export const dogTex = (latindo: boolean) => draw(`dog:${latindo}`, FULL, (p) => cachorro(p, latindo));

/** close (cabeça e ombros em alta resolução) */
export const KID_CLOSE: Region = { x0: 120, y0: 330, x1: 480, y1: 700, K: 5 };
export const AVO_CLOSE: Region = { x0: 110, y0: 150, x1: 490, y1: 520, K: 5 };
export const kidCloseTex = (o: FrontOpts, key: string, mao = false) =>
  draw(`kidc:${key}`, KID_CLOSE, (p) => { bodyFront(p, KID, { seed: 4, mode: "stand", ...o }); if (mao) maoNaBoca(p); });
export const avoCloseTex = (o: FrontOpts, key: string) =>
  draw(`avoc:${key}`, AVO_CLOSE, (p) => { bodyFront(p, AVO, { seed: 9, mode: "stand", ...o }); oculos(p); });
