import { RAMOS, enderecoCurto, lugarDe, ramoDe, subnichoDe, type Lead } from "./leads";

// Link público da prévia: a página previa/ do GitHub Pages lê a loja do próprio endereço
// (nome, estilo, lugar, nota e foto do Google), sem banco e sem nada além do que já é público.

export const SITE_PREVIA = "https://oliveirabrennobjj-beep.github.io/Meu-site/previa/";
/** WhatsApp da BN Digital, para o cliente responder direto da prévia. */
export const WHATSAPP_BN = "5522997052912";
const FOTO_GOOGLE = "https://lh3.googleusercontent.com/";

/** O que aparece como ramo na prévia: o sub-nicho, ou o tipo do Google quando é do ramo da tela. */
export function rotuloRamo(lead: Lead) {
  const ramo = ramoDe(lead);
  const sub = subnichoDe(lead);
  const tipo = lead.tipo?.trim();
  return sub?.nome ?? (tipo && (ramo.id === "geral" || ramo.tipo.test(tipo)) ? tipo : ramo.nome);
}

export function linkPrevia(lead: Lead) {
  const ramo = ramoDe(lead);
  const sub = subnichoDe(lead);
  const q = new URLSearchParams();
  q.set("n", lead.nome);
  q.set("e", sub ? `${ramo.id}.${sub.id}` : ramo.id);
  const rotulo = rotuloRamo(lead);
  if (rotulo !== (sub?.nome ?? ramo.nome)) q.set("t", rotulo);
  q.set("c", lugarDe(lead));
  if (typeof lead.nota === "number" && lead.nota > 0) {
    q.set("a", String(lead.nota));
    if (lead.avaliacoes) q.set("v", String(lead.avaliacoes));
  }
  const endereco = enderecoCurto(lead);
  if (endereco) q.set("r", endereco);
  if (lead.foto?.startsWith(FOTO_GOOGLE)) q.set("f", lead.foto.slice(FOTO_GOOGLE.length));
  return `${SITE_PREVIA}?${q.toString()}`;
}

/** Lê a loja do endereço da página pública; null quando o link veio cortado. */
export function lojaDoLink(busca: string): { lead: Lead; cidade: string; rotulo: string } | null {
  const q = new URLSearchParams(busca);
  const nome = q.get("n")?.trim().slice(0, 80);
  const [ramo, sub] = (q.get("e") ?? "").split(".");
  if (!nome || !RAMOS.some((r) => r.id === ramo)) return null;
  const nota = Number(q.get("a"));
  const avaliacoes = Number(q.get("v"));
  const foto = q.get("f") ?? "";
  const lead: Lead = {
    id: "previa",
    nome,
    whatsapp: "",
    ramo,
    subnicho: sub ?? "",
    nota: nota > 0 && nota <= 5 ? nota : null,
    avaliacoes: avaliacoes > 0 ? Math.round(avaliacoes) : null,
    endereco: q.get("r")?.slice(0, 120) || undefined,
    // Só foto do Google: o caminho não pode trazer outro endereço.
    foto: /^[\w\-/]+$/.test(foto) ? FOTO_GOOGLE + foto : undefined,
  };
  const sn = subnichoDe(lead);
  return {
    lead,
    cidade: q.get("c")?.trim().slice(0, 60) || "Casimiro de Abreu",
    rotulo: q.get("t")?.trim().slice(0, 60) || sn?.nome || ramoDe(lead).nome,
  };
}
