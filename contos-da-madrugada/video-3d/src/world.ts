// O mundo: rua de paralelepípedo à noite, sobrados com telhado colonial, postes com fios, o poste 13,
// a sala da avó (2º andar da nossa casa) e a casa do seu Tião do outro lado da rua.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { NOINK } from "./ink";
import { toon, toonOwn } from "./mats";
import * as P from "./paint";
import { Monster } from "./monster";

type V3 = [number, number, number];

// ---------------- geometria com UV em metros ----------------
const box = (w: number, h: number, d: number, tile = 0) => {
  const g = new THREE.BoxGeometry(w, h, d);
  if (tile) {
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++)
      for (let k = 0; k < 4; k++) {
        const i = f * 4 + k;
        uv.setXY(i, uv.getX(i) * (dims[f][0] / tile), uv.getY(i) * (dims[f][1] / tile));
      }
  }
  return g;
};
const at = (g: THREE.BufferGeometry, pos: V3, rot: V3 = [0, 0, 0]) => {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1));
  g.applyMatrix4(m);
  return g;
};

/** acumula geometrias por material e junta tudo em poucas malhas */
class Batch {
  parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(mat: THREE.Material, g: THREE.BufferGeometry) {
    const ng = g.index ? g.toNonIndexed() : g;
    if (!ng.attributes.uv) ng.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((ng.attributes.position.count) * 2), 2));
    for (const k of Object.keys(ng.attributes)) if (!["position", "normal", "uv"].includes(k)) ng.deleteAttribute(k);
    const arr = this.parts.get(mat) ?? [];
    arr.push(ng);
    this.parts.set(mat, arr);
  }
  build(parent: THREE.Object3D, shadows = true) {
    for (const [mat, gs] of this.parts) {
      if (!gs.length) continue;
      const mesh = new THREE.Mesh(mergeGeometries(gs), mat);
      mesh.castShadow = shadows;
      mesh.receiveShadow = true;
      parent.add(mesh);
    }
    this.parts.clear();
  }
}

// ---------------- cores ----------------
const WALLS = ["#d9c9a3", "#c98d5b", "#9fb1a3", "#d8b45c", "#b7a7c7", "#e0d6c2", "#a9c1cf", "#c77d6a"];
const SHUTTERS = ["#2f6b4f", "#2f4f7a", "#7a3b2f", "#3d5f5a", "#6b4a2a"];
const LIT = new THREE.Color(1.9, 1.35, 0.62);
const DARK = new THREE.Color("#121426");

export type WinGroup = { mat: THREE.MeshBasicMaterial; off1: number; on2: number; off2: number };

export class World {
  root = new THREE.Group();
  monster = new Monster();
  moon: THREE.DirectionalLight;
  hemi: THREE.HemisphereLight;
  pole13: THREE.PointLight;
  pole13Bulb: THREE.MeshBasicMaterial;
  pole13Pool: THREE.MeshBasicMaterial;
  lamp: THREE.PointLight;
  lampShade: THREE.MeshToonMaterial;
  phone: THREE.PointLight;
  phoneScreen: THREE.MeshBasicMaterial;
  phoneMesh: THREE.Group;
  glass: THREE.Group;
  ripple: THREE.Mesh;
  tvMat: THREE.MeshBasicMaterial;
  tvTex = { on: P.janelaTV(true), empty: P.janelaTV(false) };
  curtains: THREE.Mesh[] = [];
  groups: WinGroup[] = [];
  ourWin: THREE.MeshBasicMaterial;
  /** janela onde a coisa encosta a cabeça para escutar */
  leanWin: [number, number, number] = [0, 0, 0];

  constructor(times: { g: [number, number, number][]; last: [number, number, number] }) {
    const R = this.root;
    const B = new Batch();
    const Bwin = new Batch(); // janelas apagadas
    // grupos de janelas que apagam em tempos diferentes
    for (const [off1, on2, off2] of times.g) this.groups.push({ mat: new THREE.MeshBasicMaterial({ color: LIT.clone(), toneMapped: false }), off1, on2, off2 });
    const lastGroup: WinGroup = { mat: new THREE.MeshBasicMaterial({ color: LIT.clone(), toneMapped: false }), off1: times.last[0], on2: times.last[1], off2: times.last[2] };
    this.groups.push(lastGroup);
    const winParts = new Map<WinGroup, THREE.BufferGeometry[]>();
    const darkWinMat = new THREE.MeshBasicMaterial({ color: DARK });
    let rs = 7;
    const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);

    // ---------- céu, lua, neblina ----------
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { moonDir: { value: new THREE.Vector3(-0.55, 0.42, -0.72).normalize() } },
      vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec3 vD; uniform vec3 moonDir;
        void main(){ float h = clamp(vD.y,0.,1.);
          vec3 top = vec3(0.035,0.045,0.13), hor = vec3(0.20,0.18,0.36);
          vec3 c = mix(hor, top, pow(h,0.55));
          float m = max(dot(vD, moonDir),0.); c += vec3(0.30,0.32,0.5)*pow(m,24.)*0.8;
          gl_FragColor = vec4(c,1.); }`,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), skyMat);
    sky.layers.set(NOINK);
    sky.frustumCulled = false;
    sky.renderOrder = -1;
    R.add(sky);
    const moonC = document.createElement("canvas");
    moonC.width = moonC.height = 256;
    const mg = moonC.getContext("2d")!;
    const mgr = mg.createRadialGradient(128, 128, 40, 128, 128, 128);
    mgr.addColorStop(0, "rgba(235,238,255,1)");
    mgr.addColorStop(0.36, "rgba(225,230,255,1)");
    mgr.addColorStop(0.4, "rgba(160,170,230,0.35)");
    mgr.addColorStop(1, "rgba(120,130,220,0)");
    mg.fillStyle = mgr;
    mg.fillRect(0, 0, 256, 256);
    mg.fillStyle = "rgba(170,175,200,0.5)";
    for (const [x, y, r] of [[110, 110, 12], [150, 140, 9], [120, 150, 7], [140, 100, 6]]) { mg.beginPath(); mg.arc(x, y, r, 0, 7); mg.fill(); }
    const moon = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(moonC), transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    moon.position.copy(new THREE.Vector3(-0.55, 0.42, -0.72).normalize().multiplyScalar(600));
    moon.lookAt(0, 0, 0);
    moon.layers.set(NOINK);
    R.add(moon);

    // ---------- luzes ----------
    this.hemi = new THREE.HemisphereLight("#7a86d6", "#221a2e", 1.25);
    R.add(this.hemi);
    this.moon = new THREE.DirectionalLight("#b7c4ff", 2.2);
    this.moon.position.set(-26, 34, -2);
    this.moon.target.position.set(4, 0, -6);
    this.moon.castShadow = true;
    this.moon.shadow.mapSize.set(2048, 2048);
    const sc = this.moon.shadow.camera;
    sc.left = -38; sc.right = 38; sc.top = 38; sc.bottom = -38; sc.near = 1; sc.far = 120;
    this.moon.shadow.bias = -0.0006;
    this.moon.shadow.normalBias = 0.04;
    R.add(this.moon, this.moon.target);

    // ---------- chão: rua, meio-fio, calçadas ----------
    const Z0 = -95, Z1 = 32, L = Z1 - Z0, ZC = (Z0 + Z1) / 2;
    const cob = P.cobble();
    cob.repeat.set(8 / 2.2, L / 2.2);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(8, L), toon("#9a98a6", cob));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0, ZC);
    road.receiveShadow = true;
    R.add(road);
    const calc = toon("#d8d3c8", P.calcada(), "calcada");
    (calc.map as THREE.Texture).repeat.set(1, 1);
    const stone = toon("#8e8c88");
    for (const s of [-1, 1]) {
      B.add(stone, at(box(0.22, 0.17, L), [s * 4.09, 0.085, ZC]));
      B.add(calc, at(box(1.8, 0.15, L, 1.6), [s * 5.1, 0.075, ZC]));
    }
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), toon("#1f2422"));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    ground.receiveShadow = true;
    R.add(ground);

    // ---------- casas ----------
    const telha = toon("#c8694a", P.telha(), "telha");
    const white = toon("#ece6d8");
    const iron = toon("#1c1c22");
    const woodTex = P.madeira();
    const door = toon("#8a5a36", woodTex, "porta");
    const grass = toon("#2c3a2a");

    /** janela (moldura, vidro, peitoril, venezianas) na frente local z=0 */
    const janela = (x: number, y: number, shutter: string, lit: WinGroup | null, holes = false) => {
      const sm = toon(shutter);
      if (!holes) {
        const glass = at(new THREE.PlaneGeometry(1.0, 1.35), [x, y, 0.09]);
        if (lit) { const a = winParts.get(lit) ?? []; a.push(glass); winParts.set(lit, a); }
        else Bwin.add(darkWinMat, glass);
      }
      for (const [w, h, px, py] of [[1.24, 0.12, 0, 0.74], [1.24, 0.12, 0, -0.74], [0.12, 1.6, -0.56, 0], [0.12, 1.6, 0.56, 0], [0.06, 1.35, 0, 0]] as [number, number, number, number][]) {
        if (holes && w === 0.06) continue;
        B.add(white, at(box(w, h, 0.12), [x + px, y + py, 0.06]));
      }
      B.add(white, at(box(1.45, 0.09, 0.26), [x, y - 0.84, 0.12]));
      for (const s of [-1, 1]) B.add(sm, at(box(0.52, 1.45, 0.05), [x + s * 0.95, y, 0.18], [0, s * 0.5, 0]));
    };

    /** sobrado/casa térrea no referencial local (frente em z=0, olhando +z) */
    const casa = (o: { w: number; d: number; floors: number; color: string; shutter: string; lit: (WinGroup | null)[]; yard?: boolean; skipFront?: boolean }) => {
      const Hf = 3.2, H = o.floors * Hf + 0.3;
      const wall = toon(o.color, P.plaster(o.color), "pl" + o.color);
      if (!o.skipFront) B.add(wall, at(box(o.w, H, o.d, 2.5), [0, H / 2, -o.d / 2]));
      const base = toon(new THREE.Color(o.color).multiplyScalar(0.62).getStyle());
      B.add(base, at(box(o.w + 0.04, 0.55, 0.08), [0, 0.275, 0.03]));
      B.add(white, at(box(o.w + 0.24, 0.24, 0.34), [0, H - 0.1, 0.1]));
      if (o.floors > 1) B.add(white, at(box(o.w + 0.06, 0.14, 0.1), [0, Hf + 0.05, 0.04]));
      // telhado de duas águas, cumeeira paralela à rua
      const run = o.d / 2 + 0.6, rise = 1.7, Ls = Math.hypot(run, rise), a = Math.atan2(rise, run);
      B.add(telha, at(box(o.w + 0.6, 0.14, Ls, 1.2), [0, H + rise / 2, 0.6 - run / 2], [a, 0, 0]));
      B.add(telha, at(box(o.w + 0.6, 0.14, Ls, 1.2), [0, H + rise / 2, -o.d - 0.6 + run / 2], [-a, 0, 0]));
      const tri = new THREE.BufferGeometry();
      const v: number[] = [];
      for (const s of [-1, 1]) {
        const x = (s * o.w) / 2;
        const A = [x, H, 0], Bp = [x, H, -o.d], C = [x, H + rise * (o.d / 2) / run, -o.d / 2];
        if (s > 0) v.push(...A, ...Bp, ...C); else v.push(...A, ...C, ...Bp);
      }
      tri.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
      tri.computeVertexNormals();
      B.add(wall, tri);
      // porta e janelas
      const dx = -o.w / 4;
      B.add(door, at(box(1.0, 2.15, 0.1), [dx, 1.075 + 0.02, 0.04]));
      B.add(white, at(box(1.25, 0.12, 0.14), [dx, 2.25, 0.06]));
      janela(o.w / 4, 1.7, o.shutter, o.lit[0] ?? null);
      if (o.floors > 1) {
        janela(-o.w / 4, Hf + 1.6, o.shutter, o.lit[1] ?? null);
        janela(o.w / 4, Hf + 1.6, o.shutter, o.lit[2] ?? null);
      }
      // quintal: grama, muro baixo com portão de grade
      if (o.yard !== false) {
        B.add(grass, at(box(o.w, 0.1, 1.5), [0, 0.05, 0.75]));
        const yw = toon(new THREE.Color(o.color).multiplyScalar(0.85).getStyle());
        const gx0 = dx - 0.7, gx1 = dx + 0.7;
        B.add(yw, at(box(gx0 + o.w / 2, 0.9, 0.22), [(-o.w / 2 + gx0) / 2, 0.45, 1.5]));
        B.add(yw, at(box(o.w / 2 - gx1, 0.9, 0.22), [(gx1 + o.w / 2) / 2, 0.45, 1.5]));
        for (let x = -o.w / 2 + 0.1; x < o.w / 2; x += 0.22) {
          if (x > gx0 && x < gx1) continue;
          B.add(iron, at(box(0.035, 0.75, 0.035), [x, 1.27, 1.5]));
        }
        B.add(iron, at(box(o.w, 0.05, 0.05), [0, 1.62, 1.5]));
        for (let x = gx0 + 0.08; x < gx1; x += 0.13) B.add(iron, at(box(0.035, 1.5, 0.035), [x, 0.8, 1.5]));
        B.add(iron, at(box(1.4, 0.06, 0.06), [dx, 1.5, 1.5]));
        B.add(iron, at(box(1.4, 0.06, 0.06), [dx, 0.15, 1.5]));
      }
    };

    /** coloca uma casa no mundo: lado +1 (direita, frente para -x) ou -1 (esquerda, frente para +x) */
    const place = (side: number, z: number, xFront: number, fn: () => void) => {
      const before = new Map<THREE.Material, number>();
      for (const [m, a] of B.parts) before.set(m, a.length);
      const beforeWin = new Map<WinGroup, number>();
      for (const [m, a] of winParts) beforeWin.set(m, a.length);
      const beforeDark = (Bwin.parts.get(darkWinMat) ?? []).length;
      fn();
      const M = new THREE.Matrix4().compose(new THREE.Vector3(side * xFront, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -side * Math.PI / 2, 0)), new THREE.Vector3(1, 1, 1));
      for (const [m, a] of B.parts) for (let i = before.get(m) ?? 0; i < a.length; i++) a[i].applyMatrix4(M);
      for (const [m, a] of winParts) for (let i = beforeWin.get(m) ?? 0; i < a.length; i++) a[i].applyMatrix4(M);
      const dk = Bwin.parts.get(darkWinMat) ?? [];
      for (let i = beforeDark; i < dk.length; i++) dk[i].applyMatrix4(M);
    };

    const pickLit = (p: number) => (rnd() < p ? this.groups[Math.floor(rnd() * (this.groups.length - 1))] : null);
    // frente das casas em x = ±7.5; nossa casa (direita, z=0) e a do seu Tião (esquerda, z=-2) são especiais
    let ci = 0;
    for (const side of [1, -1]) {
      let z = 30;
      while (z > -92) {
        const w = 7 + Math.floor(rnd() * 3);
        const zc = z - w / 2 - 0.15;
        const ours = side === 1 && Math.abs(zc) < 5;
        const tiao = side === -1 && Math.abs(zc + 2) < 4.6;
        if (ours) { z = -4.15; continue; }
        if (tiao) { z = -6.15; continue; }
        const force = side === -1 && zc < -11 && zc > -26 && !this.leanWin[2];
        const floors = force || rnd() < 0.62 ? 2 : 1;
        if (force) this.leanWin = [-7.5, 4.8, zc - (w - 0.3) / 4];
        const color = WALLS[ci++ % WALLS.length], shutter = SHUTTERS[Math.floor(rnd() * SHUTTERS.length)];
        const lit = [pickLit(0.55), pickLit(0.5), pickLit(0.5)];
        place(side, zc, 7.5, () => casa({ w: w - 0.3, d: 9, floors, color, shutter, lit }));
        // fileira de trás (só aparece no plano aéreo)
        place(side, zc - 1.5, 18.5, () => casa({ w: w - 0.3, d: 8, floors: rnd() < 0.4 ? 2 : 1, color: WALLS[(ci + 3) % WALLS.length], shutter, lit: [pickLit(0.5), pickLit(0.5), pickLit(0.5)], yard: false }));
        z -= w;
      }
    }
    // casa do seu Tião: sobrado azul do outro lado da rua, TV ligada no 2º andar
    place(-1, -2, 7.5, () => casa({ w: 8, d: 9, floors: 2, color: "#8fa9c4", shutter: "#2f4f7a", lit: [null, null, null] }));
    this.tvMat = new THREE.MeshBasicMaterial({ map: this.tvTex.on, toneMapped: false });
    const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.35), this.tvMat);
    tv.position.set(-7.5 + 0.11, 3.2 + 1.6, -2 - 2); // janela da direita (vista da rua) do 2º andar
    tv.rotation.y = Math.PI / 2;
    R.add(tv);

    // ---------- nossa casa: sobrado creme, sala no 2º andar com janela aberta para a rua ----------
    const ourColor = "#e3d3a8";
    const ext = toon(ourColor, P.plaster(ourColor), "pl" + ourColor);
    const papel = toon("#d9b980", P.papelParede(), "papel");
    const xF = 7.5, D = 9, W = 8, Hf = 3.2, H = 6.7;
    const wallM = (inner: THREE.Material) => [inner, ext, ext, ext, ext, ext]; // +x é o lado de dentro da parede da frente
    const our = new THREE.Group();
    R.add(our);
    const addBox = (g: THREE.BufferGeometry, mats: THREE.Material | THREE.Material[], pos: V3) => {
      const m = new THREE.Mesh(g, mats);
      m.position.set(...pos);
      m.castShadow = true;
      m.receiveShadow = true;
      our.add(m);
      return m;
    };
    // térreo maciço
    addBox(box(D, Hf + 0.1, W, 2.5), ext, [xF + D / 2, (Hf + 0.1) / 2, 0]);
    // parede da frente do 2º andar com o vão da janela (z ∈ [-0.62, 0.62], y ∈ [4.15, 5.55])
    const y0 = Hf + 0.1, wy0 = 4.15, wy1 = 5.55, wz = 0.62, T = 0.22;
    addBox(box(T, H - y0, W / 2 - wz, 2.5), wallM(papel), [xF + T / 2, (y0 + H) / 2, -(wz + W / 2) / 2]);
    addBox(box(T, H - y0, W / 2 - wz, 2.5), wallM(papel), [xF + T / 2, (y0 + H) / 2, (wz + W / 2) / 2]);
    addBox(box(T, wy0 - y0, 2 * wz, 2.5), wallM(papel), [xF + T / 2, (y0 + wy0) / 2, 0]);
    addBox(box(T, H - wy1, 2 * wz, 2.5), wallM(papel), [xF + T / 2, (wy1 + H) / 2, 0]);
    // laterais e fundo (lado de dentro com papel de parede)
    addBox(box(D, H - y0, T, 2.5), [ext, ext, ext, ext, papel, ext], [xF + D / 2, (y0 + H) / 2, -W / 2 + T / 2]);
    addBox(box(D, H - y0, T, 2.5), [ext, ext, ext, ext, ext, papel], [xF + D / 2, (y0 + H) / 2, W / 2 - T / 2]);
    addBox(box(T, H - y0, W, 2.5), [ext, papel, ext, ext, ext, ext], [xF + D - T / 2, (y0 + H) / 2, 0]);
    // teto
    addBox(box(D, 0.2, W, 2.5), [ext, ext, ext, toon("#efe7d6"), ext, ext], [xF + D / 2, H + 0.1, 0]);
    // telhado
    const run = D / 2 + 0.6, rise = 1.8, Ls = Math.hypot(run, rise), a = Math.atan2(rise, run);
    const r1 = new THREE.Mesh(box(Ls, 0.14, W + 0.6, 1.2), telha);
    r1.position.set(xF - 0.6 + run / 2, H + 0.2 + rise / 2, 0);
    r1.rotation.z = a;
    r1.castShadow = true;
    our.add(r1);
    const r2 = r1.clone();
    r2.position.x = xF + D + 0.6 - run / 2;
    r2.rotation.z = -a;
    our.add(r2);
    // detalhes da fachada: moldura da janela de cima, porta, janela de baixo, cornija, quintal
    place(1, 0, xF, () => {
      janela(0, (wy0 + wy1) / 2, "#2f6b4f", null, true);
      B.add(door, at(box(1.0, 2.15, 0.1), [-W / 4, 1.095, 0.04]));
      B.add(white, at(box(1.25, 0.12, 0.14), [-W / 4, 2.25, 0.06]));
      janela(W / 4, 1.7, "#2f6b4f", null);
      B.add(white, at(box(W + 0.24, 0.24, 0.34), [0, H - 0.1, 0.1]));
      B.add(white, at(box(W + 0.06, 0.14, 0.1), [0, Hf + 0.05, 0.04]));
      B.add(toon("#8e7c58"), at(box(W + 0.04, 0.55, 0.08), [0, 0.275, 0.03]));
    });
    // vidro da janela da sala (sem tinta, só um reflexo azulado)
    const vidro = new THREE.Mesh(new THREE.PlaneGeometry(2 * wz, wy1 - wy0), new THREE.MeshBasicMaterial({ color: "#9fb6ff", transparent: true, opacity: 0.08, depthWrite: false }));
    vidro.position.set(xF + 0.02, (wy0 + wy1) / 2, 0);
    vidro.rotation.y = -Math.PI / 2;
    vidro.layers.set(NOINK);
    R.add(vidro);
    this.ourWin = new THREE.MeshBasicMaterial({ color: "#000000" });
    // quintal da nossa casa
    place(1, 0, xF, () => {
      B.add(grass, at(box(W, 0.1, 1.5), [0, 0.05, 0.75]));
      const yw = toon("#b9a77c");
      B.add(yw, at(box(W / 2 - 0.2, 0.9, 0.22), [-W / 4 - 0.5, 0.45, 1.5]));
      B.add(yw, at(box(W / 2 - 0.9, 0.9, 0.22), [W / 4 + 0.45, 0.45, 1.5]));
      for (let x = -W / 2 + 0.1; x < W / 2; x += 0.22) if (Math.abs(x + 0.4) > 0.75) B.add(iron, at(box(0.035, 0.75, 0.035), [x, 1.27, 1.5]));
      B.add(iron, at(box(W, 0.05, 0.05), [0, 1.62, 1.5]));
    });

    // ---------- sala (piso y = 3.3) ----------
    const FY = Hf + 0.1;
    const piso = new THREE.Mesh(new THREE.PlaneGeometry(D - 0.4, W - 0.4), toon("#7a4f30", (() => { const t = P.madeira("#7a4f30", false); t.repeat.set(4, 4); return t; })(), "piso"));
    piso.rotation.x = -Math.PI / 2;
    piso.position.set(xF + D / 2, FY + 0.005, 0);
    piso.receiveShadow = true;
    our.add(piso);
    const tap = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.4), toon("#7a2630", P.tapete(), "tapete"));
    tap.rotation.x = -Math.PI / 2;
    tap.position.set(11.6, FY + 0.012, 0.6);
    tap.receiveShadow = true;
    our.add(tap);
    const fur = new Batch();
    const wine = toon("#6d3046"), darkWood = toon("#4a2c1c"), cream = toon("#efe4c8");
    // sofá encostado no fundo
    fur.add(wine, at(box(0.95, 0.45, 2.6), [15.6, FY + 0.32, 0.6]));
    fur.add(wine, at(box(0.3, 0.95, 2.6), [16.0, FY + 0.6, 0.6]));
    for (const s of [-1, 1]) fur.add(wine, at(box(0.95, 0.62, 0.25), [15.6, FY + 0.4, 0.6 + s * 1.3]));
    for (const s of [-1, 1]) fur.add(toon("#7e3a55"), at(box(0.8, 0.14, 1.2), [15.5, FY + 0.6, 0.6 + s * 0.62]));
    // mesinha com o copo e o celular
    fur.add(darkWood, at(box(0.8, 0.06, 0.8), [10.6, FY + 0.72, 1.7]));
    for (const [dx, dz] of [[-0.33, -0.33], [0.33, -0.33], [-0.33, 0.33], [0.33, 0.33]]) fur.add(darkWood, at(box(0.06, 0.7, 0.06), [10.6 + dx, FY + 0.35, 1.7 + dz]));
    // cristaleira na parede lateral (z = +4)
    fur.add(darkWood, at(box(1.4, 2.0, 0.5), [12.0, FY + 1.0, 3.5]));
    fur.add(toon("#9fb7c4"), at(box(0.55, 0.9, 0.03), [11.68, FY + 1.45, 3.24]));
    fur.add(toon("#9fb7c4"), at(box(0.55, 0.9, 0.03), [12.32, FY + 1.45, 3.24]));
    for (const [dx, dy] of [[-0.3, 1.2], [0.3, 1.2], [-0.3, 1.65], [0.3, 1.65]]) fur.add(cream, at(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 16), [12.0 + dx, FY + dy, 3.4], [Math.PI / 2, 0, 0]));
    // quadro e relógio na parede da frente (lado de dentro)
    fur.add(darkWood, at(box(0.05, 0.75, 0.6), [xF + T + 0.03, 5.0, -2.3]));
    fur.add(toon("#5c7c9a"), at(box(0.02, 0.6, 0.45), [xF + T + 0.06, 5.0, -2.3]));
    fur.add(darkWood, at(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 24), [xF + T + 0.03, 5.8, 2.2], [0, 0, Math.PI / 2]));
    fur.add(cream, at(new THREE.CylinderGeometry(0.23, 0.23, 0.02, 24), [xF + T + 0.07, 5.8, 2.2], [0, 0, Math.PI / 2]));
    fur.add(darkWood, at(box(0.02, 0.17, 0.025), [xF + T + 0.09, 5.86, 2.2]));
    fur.add(darkWood, at(box(0.02, 0.025, 0.13), [xF + T + 0.09, 5.8, 2.25]));
    // vaso de planta no canto
    fur.add(toon("#a0522d"), at(new THREE.CylinderGeometry(0.24, 0.18, 0.45, 12), [8.2, FY + 0.22, -3.4]));
    for (let i = 0; i < 5; i++) fur.add(toon("#3e6b3a"), at(new THREE.IcosahedronGeometry(0.28, 0), [8.2 + Math.cos(i * 1.3) * 0.18, FY + 0.7 + i * 0.12, -3.4 + Math.sin(i * 1.3) * 0.18]));
    // abajur de pé
    fur.add(darkWood, at(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 16), [9.4, FY + 0.03, -2.9]));
    fur.add(darkWood, at(new THREE.CylinderGeometry(0.025, 0.025, 1.55, 8), [9.4, FY + 0.8, -2.9]));
    fur.build(our);
    this.lampShade = toonOwn("#f2d79b");
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.4, 16, 1, true), this.lampShade);
    shade.position.set(9.4, FY + 1.65, -2.9);
    shade.material.side = THREE.DoubleSide;
    our.add(shade);
    this.lamp = new THREE.PointLight("#ffc88a", 9, 0, 1.6);
    this.lamp.position.set(9.4, FY + 1.6, -2.9);
    R.add(this.lamp);
    // cortinas (do lado de dentro, x = 7.78)
    const ct = P.cortinaTex();
    for (let i = 0; i < 2; i++) {
      const g = new THREE.PlaneGeometry(1, 1.85, 24, 1);
      const pos = g.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < pos.count; k++) pos.setZ(k, 0.035 * Math.sin(pos.getX(k) * Math.PI * 2 * 5));
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, toon("#8a2432", ct, "cortina"));
      m.material.side = THREE.DoubleSide;
      m.rotation.y = Math.PI / 2;
      m.position.set(xF + T + 0.08, 4.85, 0);
      m.castShadow = true;
      our.add(m);
      this.curtains.push(m);
    }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.9, 8), darkWood);
    rod.rotation.x = Math.PI / 2;
    rod.position.set(xF + T + 0.1, 5.8, 0);
    our.add(rod);
    // copo d'água + ondinhas
    this.glass = new THREE.Group();
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.16, 16, 1, true), new THREE.MeshBasicMaterial({ color: "#cfe3ff", transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
    cup.position.y = 0.08;
    cup.layers.set(NOINK);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.044, 0.11, 16), toon("#6f9fd8"));
    water.position.y = 0.055;
    this.glass.add(cup, water);
    const rc = document.createElement("canvas");
    rc.width = rc.height = 128;
    const rg = rc.getContext("2d")!;
    rg.strokeStyle = "rgba(255,255,255,0.9)";
    for (const r of [18, 34, 50]) { rg.lineWidth = 4; rg.beginPath(); rg.arc(64, 64, r, 0, 7); rg.stroke(); }
    this.ripple = new THREE.Mesh(new THREE.CircleGeometry(0.05, 24), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(rc), transparent: true, depthWrite: false }));
    this.ripple.rotation.x = -Math.PI / 2;
    this.ripple.position.y = 0.112;
    this.ripple.layers.set(NOINK);
    this.glass.add(this.ripple);
    this.glass.position.set(10.45, FY + 0.75, 1.55);
    our.add(this.glass);
    // celular em cima da mesinha
    this.phoneMesh = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.015, 0.17), toon("#141418"));
    this.phoneScreen = new THREE.MeshBasicMaterial({ color: "#05060a", toneMapped: false });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.078, 0.155), this.phoneScreen);
    scr.rotation.x = -Math.PI / 2;
    scr.position.y = 0.009;
    this.phoneMesh.add(body, scr);
    this.phoneMesh.position.set(10.75, FY + 0.76, 1.85);
    this.phoneMesh.rotation.y = 0.5;
    our.add(this.phoneMesh);
    this.phone = new THREE.PointLight("#d6e4ff", 0, 5, 1.5);
    this.phone.position.set(10.75, FY + 1.0, 1.85);
    R.add(this.phone);

    // ---------- postes, fios, árvores ----------
    const concreto = toon("#9a9890");
    const bulbOther = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.7, 0.8), toneMapped: false });
    this.pole13Bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.1, 1.0), toneMapped: false });
    const poolTex = P.poca();
    const poolMat = new THREE.MeshBasicMaterial({ map: poolTex, color: "#ffad5c", transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false });
    this.pole13Pool = poolMat.clone();
    const poles: V3[] = [];
    const wires = new Batch();
    const wireM = toon("#121216");
    const poste = (x: number, z: number, is13 = false) => {
      const s = Math.sign(x);
      B.add(concreto, at(new THREE.CylinderGeometry(0.11, 0.17, 9.2, 10), [x, 4.6, z]));
      B.add(concreto, at(box(0.12, 0.12, 1.8), [x, 8.7, z]));
      for (const dz of [-0.75, 0, 0.75]) B.add(white, at(new THREE.CylinderGeometry(0.035, 0.05, 0.16, 6), [x, 8.84, z + dz]));
      // braço da luminária sobre a rua
      B.add(iron, at(box(1.6, 0.07, 0.07), [x - s * 0.8, 7.95, z], [0, 0, s * 0.12]));
      B.add(toon("#3a3c44"), at(box(0.62, 0.16, 0.3), [x - s * 1.55, 7.78, z]));
      const bulb = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.22), is13 ? this.pole13Bulb : bulbOther);
      bulb.rotation.x = Math.PI / 2;
      bulb.position.set(x - s * 1.55, 7.69, z);
      bulb.layers.set(NOINK);
      R.add(bulb);
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), is13 ? this.pole13Pool : poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(x - s * 1.8, 0.03, z);
      pool.layers.set(NOINK);
      R.add(pool);
      if (rnd() < 0.4 && !is13) B.add(toon("#5d6168"), at(new THREE.CylinderGeometry(0.32, 0.32, 0.9, 12), [x + s * 0.4, 7.3, z]));
      poles.push([x, 8.84, z]);
    };
    for (const z of [22, -26, -50, -74]) poste(4.95, z);
    poste(4.95, -2.2, true);
    for (const z of [10, -14, -38, -62, -86]) poste(-4.95, z);
    // placas "13"
    const placa = new THREE.MeshBasicMaterial({ map: P.placa("13") });
    for (const y of [2.6, 6.9]) {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.45), placa);
      pl.position.set(4.95 - 0.19, y, -2.2);
      pl.rotation.y = -Math.PI / 2;
      R.add(pl);
    }
    // fios com barriga entre postes do mesmo lado
    for (const side of [1, -1]) {
      const ps = poles.filter((p) => Math.sign(p[0]) === side).sort((a, b) => b[2] - a[2]);
      for (let i = 0; i + 1 < ps.length; i++)
        for (const dz of [-0.75, 0, 0.75]) {
          const a0 = new THREE.Vector3(ps[i][0], ps[i][1] + 0.08, ps[i][2] + dz), a1 = new THREE.Vector3(ps[i + 1][0], ps[i + 1][1] + 0.08, ps[i + 1][2] + dz);
          const pts: THREE.Vector3[] = [];
          for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push(a0.clone().lerp(a1, t).add(new THREE.Vector3(0, -1.1 * 4 * t * (1 - t), 0))); }
          wires.add(wireM, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.025, 5));
        }
    }
    // fio cruzando a rua no poste 13 até a casa do seu Tião e até a nossa
    for (const [a0, a1] of [[[4.95, 8.7, -2.2], [-7.4, 6.4, -2.2]], [[4.95, 8.6, -2.2], [7.4, 6.3, -1.6]]] as [V3, V3][]) {
      const A = new THREE.Vector3(...a0), Bv = new THREE.Vector3(...a1), pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push(A.clone().lerp(Bv, t).add(new THREE.Vector3(0, -0.9 * 4 * t * (1 - t), 0))); }
      wires.add(wireM, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.022, 5));
    }
    wires.build(R, false);
    // árvores nas calçadas
    const leaf = toon("#2f4a33"), trunk = toon("#4a3426");
    for (const [x, z] of [[-5.3, 18], [5.4, -14], [-5.3, -30], [5.4, -44], [-5.3, -62], [5.4, 12]] as [number, number][]) {
      B.add(trunk, at(new THREE.CylinderGeometry(0.12, 0.18, 3.2, 8), [x, 1.6, z]));
      for (let i = 0; i < 4; i++) B.add(leaf, at(new THREE.IcosahedronGeometry(1.1 + rnd() * 0.4, 0), [x + (rnd() - 0.5) * 1.2, 3.6 + rnd() * 1.1, z + (rnd() - 0.5) * 1.2]));
    }

    // ---------- monta tudo ----------
    B.build(R);
    Bwin.build(R, false);
    for (const [grp, gs] of winParts) {
      const m = new THREE.Mesh(mergeGeometries(gs), grp.mat);
      R.add(m);
    }
    this.pole13 = new THREE.PointLight("#ffcf9a", 70, 0, 1.8);
    this.pole13.position.set(4.95 - 1.55, 7.5, -2.2);
    R.add(this.pole13);
    R.add(this.monster.root);
    R.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true; });
    sky.receiveShadow = false;
  }

  /** cortinas: abertura 0 = fechada com fresta, 1 = aberta */
  setCurtains(open: number, fresta = 0.12) {
    const z0 = -1.4, z1 = 1.4, zc = 0.04;
    const widthA = (zc - fresta / 2 - z0) * (1 - open) + 0.45 * open;
    const widthB = (z1 - (zc + fresta / 2)) * (1 - open) + 0.45 * open;
    const [A, Bc] = this.curtains;
    A.scale.x = widthA;
    A.position.z = z0 + widthA / 2;
    Bc.scale.x = widthB;
    Bc.position.z = z1 - widthB / 2;
  }

  setWindows(t: number) {
    for (const g of this.groups) {
      const on = t < g.off1 || (t >= g.on2 && t < g.off2);
      g.mat.color.copy(on ? LIT : DARK);
    }
  }
}
