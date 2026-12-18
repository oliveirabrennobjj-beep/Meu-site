// "O Magro": criatura alta (≈9,6 m), magra, de braços compridos, cara escura com sorriso de dentes finos.
// Rig feito de grupos: quadril → pernas (coxa, canela) e coluna → ombros (braço, antebraço, mão) e pescoço → cabeça.
import * as THREE from "three";
import { toon } from "./mats";

const BODY = "#5a5d6b";
const LIMB = (r0: number, r1: number, L: number, m: THREE.Material) => {
  const g = new THREE.CylinderGeometry(r0, r1, L, 10, 1);
  g.translate(0, -L / 2, 0);
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true;
  return mesh;
};
const joint = (r: number, m: THREE.Material) => {
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m);
  s.castShadow = true;
  return s;
};

export type MonsterPose = {
  pos: [number, number, number];
  heading: number; // rad; 0 = olhando para +z
  walk: number; // fase da caminhada (passos)
  walking: number; // 0..1 quanto da caminhada aplicar
  bend: number; // inclinação do tronco para frente (rad)
  crouch: number; // dobra dos joelhos 0..2 (acima de 1 abre as pernas, agachado de aranha)
  headYaw: number;
  headTilt: number; // inclinar a cabeça de lado (escutar)
  headPitch: number; // extra, + = olhar para baixo
  reachR: number; // 0..1 braço direito esticado para frente
  reachL: number;
  smile: number; // 0..1
  eyes: number; // brilho dos olhos
};

export const POSE0: MonsterPose = {
  pos: [0, 0, 0], heading: 0, walk: 0, walking: 0, bend: 0.08, crouch: 0, headYaw: 0, headTilt: 0, headPitch: 0,
  reachR: 0, reachL: 0, smile: 0, eyes: 1,
};

const FOOT = new THREE.Vector3();
export class Monster {
  root = new THREE.Group();
  hips = new THREE.Group();
  spine = new THREE.Group();
  neck = new THREE.Group();
  head = new THREE.Group();
  legs: { hip: THREE.Group; knee: THREE.Group; foot: THREE.Mesh }[] = [];
  arms: { sh: THREE.Group; el: THREE.Group; hand: THREE.Group }[] = [];
  mouth = new THREE.Group();
  teeth: THREE.Mesh[] = [];
  mouthIn: THREE.Mesh;
  crease: THREE.Mesh;
  eyeMat: THREE.MeshBasicMaterial;
  static THIGH = 2.7;
  static SHIN = 2.7;
  static TORSO = 2.3;

  constructor() {
    const m = toon(BODY);
    const mHead = toon("#65687a");
    this.root.add(this.hips);
    this.hips.position.y = Monster.THIGH + Monster.SHIN + 0.1;
    // pernas
    for (const side of [-1, 1]) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.32, 0, 0);
      hip.add(LIMB(0.16, 0.1, Monster.THIGH, m));
      const knee = new THREE.Group();
      knee.position.y = -Monster.THIGH;
      knee.add(joint(0.13, m));
      knee.add(LIMB(0.1, 0.07, Monster.SHIN, m));
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.7), m);
      foot.position.set(0, -Monster.SHIN - 0.02, 0.22);
      foot.castShadow = true;
      knee.add(foot);
      hip.add(knee);
      this.hips.add(hip);
      this.legs.push({ hip, knee, foot });
    }
    // pelve
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), m);
    pelvis.scale.set(1, 0.55, 0.7);
    this.hips.add(pelvis);
    // tronco: fuso afinando na cintura, com costelas marcadas
    this.hips.add(this.spine);
    const torsoG = new THREE.CylinderGeometry(0.46, 0.2, Monster.TORSO, 12, 1);
    torsoG.translate(0, Monster.TORSO / 2, 0);
    const torso = new THREE.Mesh(torsoG, m);
    torso.scale.z = 0.65;
    torso.castShadow = true;
    this.spine.add(torso);
    for (let i = 0; i < 4; i++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.36 - i * 0.03, 0.035, 6, 16, Math.PI), m);
      rib.position.set(0, Monster.TORSO * (0.55 + i * 0.1), 0.05);
      rib.rotation.set(0, 0, Math.PI);
      rib.scale.set(1, 0.4, 1.1);
      this.spine.add(rib);
    }
    // ombros e braços
    for (const side of [-1, 1]) {
      const sh = new THREE.Group();
      sh.position.set(side * 0.56, Monster.TORSO - 0.08, 0);
      sh.add(joint(0.14, m));
      sh.add(LIMB(0.1, 0.07, 2.4, m));
      const el = new THREE.Group();
      el.position.y = -2.4;
      el.add(joint(0.09, m));
      el.add(LIMB(0.07, 0.05, 2.3, m));
      const hand = new THREE.Group();
      hand.position.y = -2.3;
      for (let f = 0; f < 4; f++) {
        const fing = LIMB(0.03, 0.012, 0.75, m);
        fing.rotation.set(0.15 * (f - 1.5) * 0.4, 0, 0.18 * (f - 1.5));
        hand.add(fing);
      }
      el.add(hand);
      sh.add(el);
      this.spine.add(sh);
      this.arms.push({ sh, el, hand });
    }
    // pescoço e cabeça
    this.neck.position.y = Monster.TORSO;
    this.spine.add(this.neck);
    const neckG = new THREE.CylinderGeometry(0.08, 0.12, 0.75, 8);
    neckG.translate(0, 0.37, 0);
    const neckM = new THREE.Mesh(neckG, m);
    neckM.castShadow = true;
    this.neck.add(neckM);
    this.head.position.y = 0.72;
    this.neck.add(this.head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 16), mHead);
    skull.scale.set(0.82, 1.25, 0.9);
    skull.position.set(0, 0.5, 0);
    skull.castShadow = true;
    this.head.add(skull);
    // olhos: dois pontinhos vermelhos fundos
    this.eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.25, 0.2), toneMapped: false });
    for (const side of [-1, 1]) {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: "#050307" }));
      socket.scale.set(1.1, 0.7, 0.5);
      socket.position.set(side * 0.17, 0.72, 0.41);
      this.head.add(socket);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), this.eyeMat);
      eye.position.set(side * 0.17, 0.72, 0.44);
      this.head.add(eye);
    }
    // boca: vinco fechado + boca aberta com duas fileiras de dentes
    this.mouth.position.set(0, 0.3, 0.33);
    this.head.add(this.mouth);
    // boca fechada: risco quase reto (sem cara de sorriso simpático)
    this.crease = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.02, 6, 20, Math.PI * 0.26), new THREE.MeshBasicMaterial({ color: "#050307" }));
    this.crease.rotation.set(0, 0, Math.PI * 1.5 - Math.PI * 0.13);
    this.crease.position.set(0, 0.6, 0.02);
    this.mouth.add(this.crease);
    this.mouthIn = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 10), new THREE.MeshBasicMaterial({ color: "#2a0509" }));
    this.mouthIn.scale.set(1.15, 0.5, 0.35);
    this.mouth.add(this.mouthIn);
    const toothM = toon("#efe9da");
    const N = 14;
    for (const row of [1, -1])
      for (let i = 0; i < N; i++) {
        const a = Math.PI * (0.08 + (0.84 * i) / (N - 1));
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.11, 5), toothM);
        const x = -Math.cos(a) * 0.32, y = row > 0 ? 0.07 + Math.sin(a) * 0.02 : -0.08 - Math.sin(a) * 0.03;
        tooth.position.set(x, y, 0.1 - Math.abs(x) * 0.25);
        tooth.rotation.z = row > 0 ? Math.PI : 0;
        this.mouth.add(tooth);
        this.teeth.push(tooth);
      }
  }

  pose(p: MonsterPose) {
    this.root.position.set(...p.pos);
    this.root.rotation.y = p.heading;
    const w = p.walk * Math.PI * 2, k = p.walking;
    // pernas: passada lenta, joelho dobra quando a perna vem para frente; agachado abre as pernas para os lados
    const crouchHip = 0.55 * p.crouch, crouchKnee = 1.1 * p.crouch, splay = 0.6 * Math.min(1, p.crouch);
    this.legs.forEach((L, i) => {
      const ph = w + i * Math.PI;
      L.hip.rotation.x = -(0.42 * Math.sin(ph) * k) - crouchHip;
      L.hip.rotation.z = (i === 0 ? -1 : 1) * splay;
      L.knee.rotation.x = (0.55 * Math.max(0, Math.cos(ph)) * k) + crouchKnee;
    });
    // altura do quadril: o pé mais baixo encosta no chão
    this.hips.position.y = Monster.THIGH + Monster.SHIN + 0.1;
    this.root.updateMatrixWorld(true);
    let minY = Infinity;
    for (const L of this.legs) { L.foot.getWorldPosition(FOOT); this.root.worldToLocal(FOOT); minY = Math.min(minY, FOOT.y); }
    this.hips.position.y -= minY - 0.04;
    this.hips.rotation.y = 0.06 * Math.sin(w) * k;
    // tronco
    this.spine.rotation.x = p.bend;
    this.spine.rotation.z = 0.05 * Math.sin(w) * k;
    // pescoço compensa a inclinação para a cara ficar de frente
    this.neck.rotation.x = -p.bend * 0.75 + p.headPitch * 0.5;
    this.head.rotation.set(-p.bend * 0.25 + p.headPitch * 0.5, p.headYaw, p.headTilt);
    // braços: pendurados (contra a inclinação), balançando, ou esticados para frente
    this.arms.forEach((A, i) => {
      const side = i === 0 ? -1 : 1;
      const reach = side > 0 ? p.reachR : p.reachL;
      const swing = 0.25 * Math.sin(w + (i ? 0 : Math.PI)) * k;
      const hang = -p.bend + swing;
      const fwd = -Math.PI / 2 - p.bend + 0.05;
      A.sh.rotation.x = hang + (fwd - hang) * reach;
      A.sh.rotation.z = side * (0.12 - 0.08 * reach);
      A.el.rotation.x = -0.25 * (1 - reach) - 0.1;
      A.hand.rotation.x = -0.2 + 0.3 * reach;
    });
    // boca
    const s = Math.max(0, Math.min(1, p.smile));
    this.crease.visible = s < 0.15;
    this.mouthIn.visible = s >= 0.05;
    this.mouthIn.scale.set(1.15 * (0.6 + 0.4 * s), 0.5 * s + 0.02, 0.35);
    for (const t of this.teeth) t.scale.setScalar(s < 0.05 ? 0.0001 : 0.4 + 0.6 * s);
    this.eyeMat.color.setRGB(3 * p.eyes, 0.25 * p.eyes, 0.2 * p.eyes);
  }
}
