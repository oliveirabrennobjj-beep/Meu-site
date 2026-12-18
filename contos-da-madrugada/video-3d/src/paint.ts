// Texturas pintadas em Canvas2D (pedra, calçada, reboco, telha, madeira, papel de parede).
import * as THREE from "three";

const rnd = (() => {
  let s = 12345;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
})();

const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
};
const tex = (c: HTMLCanvasElement, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
const hsl = (h: number, s: number, l: number) => `hsl(${h},${s}%,${l}%)`;

/** paralelepípedo: pedras arredondadas com rejunte escuro */
export const cobble = () => {
  const [c, g] = canvas(512, 512);
  g.fillStyle = "#1d1c22";
  g.fillRect(0, 0, 512, 512);
  const rows = 12, rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    let x = r % 2 ? -20 : 0;
    while (x < 512) {
      const w = 34 + rnd() * 22;
      const l = 34 + rnd() * 14;
      g.fillStyle = hsl(230 + rnd() * 30, 8 + rnd() * 6, l);
      const y = r * rh + 3;
      g.beginPath();
      g.roundRect(x + 3, y, w - 6, rh - 6, 9);
      g.fill();
      g.fillStyle = "rgba(255,255,255,0.07)";
      g.beginPath();
      g.roundRect(x + 6, y + 3, w - 14, (rh - 6) * 0.4, 6);
      g.fill();
      x += w;
    }
  }
  return tex(c);
};

/** calçada portuguesa (ondas preto e branco) */
export const calcada = () => {
  const [c, g] = canvas(512, 512);
  g.fillStyle = "#c9c4bb";
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#2b2a2e";
  for (let band = -1; band < 5; band++) {
    g.beginPath();
    for (let y = 0; y <= 512; y += 8) {
      const x = 128 * band + 40 * Math.sin((y / 512) * Math.PI * 2);
      if (y === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    for (let y = 512; y >= 0; y -= 8) g.lineTo(128 * band + 58 + 40 * Math.sin((y / 512) * Math.PI * 2), y);
    g.fill();
  }
  g.strokeStyle = "rgba(0,0,0,0.18)";
  g.lineWidth = 1;
  for (let i = 0; i < 512; i += 10) {
    g.beginPath(); g.moveTo(0, i + rnd() * 3); g.lineTo(512, i + rnd() * 3); g.stroke();
    g.beginPath(); g.moveTo(i + rnd() * 3, 0); g.lineTo(i + rnd() * 3, 512); g.stroke();
  }
  return tex(c);
};

/** reboco: cor base com manchas suaves e umidade perto do chão */
const plasterCache = new Map<string, THREE.CanvasTexture>();
export const plaster = (base: string) => {
  const hit = plasterCache.get(base);
  if (hit) return hit;
  const [c, g] = canvas(256, 256);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) {
    g.fillStyle = rnd() < 0.5 ? "rgba(0,0,0,0.035)" : "rgba(255,255,255,0.035)";
    g.beginPath();
    g.ellipse(rnd() * 256, rnd() * 256, 6 + rnd() * 26, 4 + rnd() * 16, rnd() * 3, 0, Math.PI * 2);
    g.fill();
  }
  const gr = g.createLinearGradient(0, 200, 0, 256);
  gr.addColorStop(0, "rgba(40,30,30,0)");
  gr.addColorStop(1, "rgba(40,30,30,0.22)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  const t = tex(c);
  plasterCache.set(base, t);
  return t;
};

/** telha colonial: fileiras com junta escura */
export const telha = () => {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#8f3a22";
  g.fillRect(0, 0, 256, 256);
  const rows = 8, cols = 10;
  for (let r = 0; r < rows; r++)
    for (let k = 0; k < cols; k++) {
      const x = k * 25.6 + (r % 2 ? 12.8 : 0), y = r * 32;
      const gr = g.createLinearGradient(x, 0, x + 25.6, 0);
      const l = 36 + rnd() * 8;
      gr.addColorStop(0, hsl(14, 55, l - 10));
      gr.addColorStop(0.5, hsl(16, 60, l + 6));
      gr.addColorStop(1, hsl(14, 55, l - 12));
      g.fillStyle = gr;
      g.beginPath();
      g.roundRect(x + 1, y + 2, 23.6, 30, 8);
      g.fill();
    }
  g.fillStyle = "rgba(20,8,6,0.55)";
  for (let r = 0; r < rows; r++) g.fillRect(0, r * 32, 256, 3);
  return tex(c);
};

/** tábuas de madeira (porta, assoalho) */
export const madeira = (base = "#6b4126", vertical = true) => {
  const [c, g] = canvas(256, 256);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = `rgba(0,0,0,${0.04 + rnd() * 0.08})`;
    if (vertical) g.fillRect(i * 32, 0, 32, 256);
    else g.fillRect(0, i * 32, 256, 32);
    g.fillStyle = "rgba(20,10,5,0.6)";
    if (vertical) g.fillRect(i * 32, 0, 2, 256);
    else g.fillRect(0, i * 32, 256, 2);
  }
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = "rgba(30,15,5,0.12)";
    g.beginPath();
    const x = rnd() * 256;
    if (vertical) { g.moveTo(x, 0); g.bezierCurveTo(x + 6, 80, x - 6, 170, x, 256); }
    else { g.moveTo(0, x); g.bezierCurveTo(80, x + 6, 170, x - 6, 256, x); }
    g.stroke();
  }
  return tex(c);
};

/** papel de parede antigo (listras + florzinhas) */
export const papelParede = () => {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#c9a86a";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? "#bf9b5c" : "#d0b277";
    g.fillRect(i * 32, 0, 32, 256);
  }
  g.fillStyle = "#8c5a3a";
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 4; j++) {
      const x = i * 32 + 16, y = j * 64 + (i % 2 ? 32 : 0) + 16;
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.ellipse(x + Math.cos((k * Math.PI) / 2) * 4, y + Math.sin((k * Math.PI) / 2) * 4, 3, 3, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  return tex(c);
};

/** tapete */
export const tapete = () => {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#7a2630";
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#d9b26a";
  g.lineWidth = 8;
  g.strokeRect(18, 18, 220, 220);
  g.lineWidth = 3;
  g.strokeRect(36, 36, 184, 184);
  g.fillStyle = "#d9b26a";
  g.beginPath(); g.moveTo(128, 70); g.lineTo(186, 128); g.lineTo(128, 186); g.lineTo(70, 128); g.closePath(); g.fill();
  g.fillStyle = "#7a2630";
  g.beginPath(); g.moveTo(128, 92); g.lineTo(164, 128); g.lineTo(128, 164); g.lineTo(92, 128); g.closePath(); g.fill();
  return tex(c);
};

/** placa do poste com número */
export const placa = (n: string) => {
  const [c, g] = canvas(128, 160);
  g.fillStyle = "#f2efe4";
  g.fillRect(0, 0, 128, 160);
  g.strokeStyle = "#111";
  g.lineWidth = 8;
  g.strokeRect(4, 4, 120, 152);
  g.fillStyle = "#111";
  g.font = "900 92px Montserrat, Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(n, 64, 86);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** mancha de luz redonda (poça de luz do poste) */
export const poca = () => {
  const [c, g] = canvas(256, 256);
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.45, "rgba(255,255,255,0.45)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  return t;
};

/** janela da casa do seu Tião: luz azul da TV com a silhueta dele na poltrona */
export const janelaTV = (tiao: boolean) => {
  const [c, g] = canvas(256, 320);
  const gr = g.createRadialGradient(128, 190, 10, 128, 190, 230);
  gr.addColorStop(0, "#d8ecff");
  gr.addColorStop(0.4, "#6fa8f0");
  gr.addColorStop(1, "#1b2a66");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 320);
  if (tiao) {
    g.fillStyle = "#0b0c18";
    g.beginPath(); g.ellipse(128, 168, 40, 44, 0, 0, Math.PI * 2); g.fill(); // cabeça
    g.beginPath(); g.roundRect(58, 200, 140, 120, 40); g.fill(); // ombros
    g.fillStyle = "#151a3a";
    g.beginPath(); g.roundRect(30, 222, 196, 98, 26); g.fill(); // poltrona
    g.fillStyle = "#0b0c18";
    g.beginPath(); g.roundRect(70, 206, 116, 114, 34); g.fill();
  }
  // cortina fina dos lados
  g.fillStyle = "rgba(20,30,80,0.55)";
  g.fillRect(0, 0, 40, 320);
  g.fillRect(216, 0, 40, 320);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** cortina com dobras */
export const cortinaTex = () => {
  const [c, g] = canvas(256, 64);
  for (let x = 0; x < 256; x++) {
    const k = 0.55 + 0.45 * Math.cos((x / 256) * Math.PI * 2 * 6);
    g.fillStyle = `rgb(${Math.round(120 * k + 40)},${Math.round(26 * k + 12)},${Math.round(34 * k + 14)})`;
    g.fillRect(x, 0, 1, 64);
  }
  return tex(c);
};
