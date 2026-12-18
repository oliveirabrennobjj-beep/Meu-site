// Linha do tempo do conto "O Poste 13": tudo sincronizado com as palavras da narração (words.json).
import raw from "./words.json";

export type Word = { t: string; s: number; e: number };
export const FPS = 30;
export const WORDS = raw as Word[];
export const AUDIO_S = 81.2;
export const DURATION_S = AUDIO_S + 0.9;

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, "").trim();
const NW = WORDS.map((w) => norm(w.t));

/** índice da primeira palavra da frase (busca a partir de `from`) */
const find = (phrase: string, from = 0) => {
  const p = norm(phrase).split(/\s+/);
  for (let i = from; i <= NW.length - p.length; i++) if (p.every((x, k) => NW[i + k] === x)) return i;
  throw new Error(`frase não achada: ${phrase}`);
};
/** começo (s) da frase; "frase#2" = segunda ocorrência */
export const at = (phrase: string) => {
  const [p, n] = phrase.split("#");
  let i = find(p);
  for (let k = 1; k < Number(n || 1); k++) i = find(p, i + 1);
  return WORDS[i].s;
};
/** fim (s) da última palavra da frase */
export const end = (phrase: string) => {
  const [p, n] = phrase.split("#");
  let i = find(p);
  for (let k = 1; k < Number(n || 1); k++) i = find(p, i + 1);
  return WORDS[i + norm(p).split(/\s+/).length - 1].e;
};

// ---------------- momentos da história ----------------
export const T = {
  pisca: at("pisca tres vezes"),
  ninguem: at("ninguem sabe"),
  luzAcesa: at("luz acesa"),
  naoAparece: at("nao aparece mais"),
  euTinha: at("eu tinha onze"),
  piscou: at("piscou"),
  uma: at("uma"),
  duas: at("duas"),
  tres: at("tres#2"),
  apagou: at("apagou as luzes"),
  cortina: at("fechou a cortina"),
  puxou: at("me puxou"),
  laFora: at("la fora"),
  pararam: at("pararam de latir"),
  todos: at("todos ao mesmo"),
  passos: at("ai vieram os passos"),
  lentos: at("lentos"),
  pesados: at("tao pesados"),
  tremia: at("tremia"),
  sussurrou: at("minha avo sussurrou"),
  naoOlha2: at("nao olha#2"),
  masEu: at("mas eu olhei"),
  fresta: at("pela fresta"),
  coisa: at("uma coisa magra"),
  maisAlta: at("mais alta que"),
  andando: at("andando no meio"),
  parava: at("ela parava"),
  escutando: at("como se estivesse"),
  tiao: at("na casa do seu tiao"),
  tvLigada: at("ainda tava ligada"),
  enfiou: at("a coisa enfiou"),
  tvApagou: at("e a luz da televisao"),
  apagouTv: at("apagou#2"),
  virou: at("ai ela virou"),
  veio: at("e veio pra nossa"),
  encostou: at("encostou a cara"),
  sorriu: at("e sorriu"),
  tapou: at("minha avo tapou"),
  ninguemResp: at("ninguem respirou"),
  celular: at("foi quando o celular"),
  tocar: at("comecou a tocar"),
  visor: at("no visor"),
  seuTiao2: at("seu tiao#2"),
  atendia: at("voce atendia"),
  comenta: at("comenta ai"),
  parte: at("parte dois"),
  curso: at("voce quer aprender"),
};

// passos do monstro (tremor da câmera e som): uma pisada a cada ~0,8 s
const steps = (a: number, b: number, dt: number) => {
  const out: number[] = [];
  for (let t = a; t < b; t += dt) out.push(t);
  return out;
};
export const STEPS = [
  ...steps(T.passos + 0.55, T.sussurrou - 0.3, 0.82),
  ...steps(T.coisa, T.parava, 1.05),
  ...steps(T.veio, T.encostou - 0.2, 0.75),
];

/** piscadas do poste 13: [início, duração] */
export const FLICKERS: [number, number][] = [
  [at("pisca"), 0.16], [at("tres"), 0.16], [at("vezes"), 0.16],
  [T.piscou, 0.14], [T.piscou + 0.3, 0.12],
  [T.uma, 0.22], [T.duas, 0.22], [T.tres, 0.22],
  [T.atendia + 0.4, 0.15], [T.atendia + 0.75, 0.15], [T.atendia + 1.05, 0.15],
];
export const poleOn = (t: number) => !FLICKERS.some(([a, d]) => t >= a && t < a + d);

// palavras de medo em vermelho na legenda
export const RED = new Set(["apagar", "tudo", "acesa", "piscou", "tres", "passos", "pesados", "tremia", "olha", "olhei", "magra",
  "alta", "escutando", "apagou", "sorriu", "respirou", "tocar", "tiao"]);
