import type { CSSProperties, ReactNode, SyntheticEvent } from "react";
import { ArrowRight, MapPin, MessageCircle, Navigation, Star, type LucideIcon } from "lucide-react";
import { enderecoCurto, fmtInt, type Lead } from "../leads";
import type { Tema } from "../Demonstracao";

// Peças comuns dos modelos de prévia. Regras de conteúdo valem para todos: nada de preço,
// depoimento, horário ou número inventado; a nota é só a real do Google; a marca é o nome da loja.

export interface PropsModelo {
  lead: Lead;
  t: Tema;
  capa: string;
  onCapaErro: () => void;
  ramoNome: string;
  cidade: string;
  demo: (oque: string) => () => void;
}

/** Luminância relativa de uma cor #rrggbb (0 = preto, 1 = branco). */
export function luz(cor: string): number {
  const m = /^#([0-9a-f]{6})/i.exec(cor);
  if (!m) return 1;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(m[1].slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Clareia a cor só o necessário pra ler bem sobre fundo quase preto (contraste perto de 5:1). */
export function realce(cor: string, alvo = 0.22): string {
  const m = /^#([0-9a-f]{6})/i.exec(cor);
  if (!m) return cor;
  const rgb = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  for (let p = 0; p <= 0.9; p += 0.05) {
    const hex = `#${rgb.map((c) => Math.round(c + (255 - c) * p).toString(16).padStart(2, "0")).join("")}`;
    if (luz(hex) >= alvo) return hex;
  }
  return "#ffffff";
}

/** Texto que lê em cima da cor: preto quase puro nas claras, branco nas escuras. */
export const tintaSobre = (cor: string) => (luz(cor) > 0.42 ? "#141210" : "#ffffff");

export const iniciais = (nome: string) =>
  nome.replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "•";

export function notaDe(lead: Lead) {
  const tem = typeof lead.nota === "number" && lead.nota > 0;
  return {
    tem,
    nota: tem ? lead.nota!.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : "",
    avaliacoes: tem && lead.avaliacoes ? `${fmtInt(lead.avaliacoes)} avaliações` : "",
  };
}

/** Foto do banco do estilo: 1 capa, 2 paisagem, 3 e 4 quadradas. */
export const fotoDe = (t: Tema, n: 1 | 2 | 3 | 4) => `img/demo/${t.foto}-${n}.webp`;

/** Os 4 serviços do tema com as fotos do banco na ordem dos cartões (3, 4, 2, 1). */
export const cartoesDe = (t: Tema) =>
  t.servicos.slice(0, 4).map(([nome, linha, icone], i) => ({ nome, linha, icone, foto: fotoDe(t, ([3, 4, 2, 1] as const)[i]) }));

/** Se a foto do cartão falhar, some o cartão inteiro (nunca imagem quebrada). */
export const someCartao = (e: SyntheticEvent<HTMLImageElement>) => {
  const li = e.currentTarget.closest("li");
  if (li) li.style.display = "none";
  else e.currentTarget.style.visibility = "hidden";
};

export function enderecoDe(lead: Lead, cidade: string) {
  return lead.endereco ? enderecoCurto(lead) || cidade : cidade;
}

/** Botão de canto reto (os sites do Brenno não usam pílula): cheio ou contorno, com seta. */
export function Botao({
  children, onClick, fundo, cor, contorno, seta = true, className = "", style,
}: {
  children: ReactNode;
  onClick: () => void;
  fundo?: string;
  cor: string;
  contorno?: boolean;
  seta?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[3px] px-5 text-[12.5px] font-bold uppercase tracking-[0.14em] ${className}`}
      style={{ background: contorno ? "transparent" : fundo, color: cor, boxShadow: contorno ? `inset 0 0 0 1.5px ${cor}` : undefined, ...style }}
    >
      {children}
      {seta && <ArrowRight aria-hidden="true" className="size-4" strokeWidth={2.2} />}
    </button>
  );
}

/** Faixa de 4 diferenciais com ícone fino. Só fatos que valem pra qualquer loja do ramo ou que são reais. */
export function Diferenciais({
  itens, corIcone, corTexto, corSuave, linha,
}: {
  itens: [LucideIcon, string, string][];
  corIcone: string;
  corTexto: string;
  corSuave: string;
  linha: string;
}) {
  return (
    <ul className="grid grid-cols-2 @5xl:mx-auto @5xl:max-w-[1152px] @5xl:grid-cols-4" style={{ color: corTexto }}>
      {itens.map(([Icone, titulo, texto], i) => (
        <li
          key={titulo}
          // Celular: 2 x 2 com linhas no meio. Computador: uma fileira de 4.
          className={`flex items-start gap-3 px-4 py-5 @5xl:gap-4 @5xl:px-8 @5xl:py-8 ${i > 1 ? "border-t @5xl:border-t-0" : ""} ${i % 2 ? "border-l" : ""} ${i === 2 ? "@5xl:border-l" : ""}`}
          style={{ borderColor: linha }}
        >
          <Icone aria-hidden="true" className="mt-0.5 size-6 shrink-0 @5xl:size-9" strokeWidth={1.3} style={{ color: corIcone }} />
          <span className="min-w-0">
            <span className="block text-[11.5px] font-bold uppercase leading-tight tracking-[0.12em] @5xl:text-[13.5px]">{titulo}</span>
            <span className="mt-1 block text-[12.5px] leading-snug @5xl:text-[15px]" style={{ color: corSuave }}>{texto}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Os fatos que toda prévia pode dizer sem inventar nada. */
export function fatosBasicos(lead: Lead, cidade: string, primeiro: [LucideIcon, string, string]): [LucideIcon, string, string][] {
  const n = notaDe(lead);
  return [
    primeiro,
    [MessageCircle, "Pelo WhatsApp", "Fale direto com a loja"],
    n.tem ? [Star, `Nota ${n.nota}`, n.avaliacoes ? `${n.avaliacoes} no Google` : "No Google"] : [Navigation, "Como chegar", "Rota pelo Google Maps"],
    [MapPin, "Onde fica", cidade],
  ];
}

/** Rodapé em colunas: marca, navegação, contato. */
export function Rodape({
  lead, cidade, fundo, cor, suave, acento, nav, marca, linha,
}: {
  lead: Lead;
  cidade: string;
  fundo: string;
  cor: string;
  suave: string;
  acento: string;
  nav: string[];
  marca: ReactNode;
  linha: string;
}) {
  return (
    <footer className="px-5 pb-10 pt-9 @5xl:px-16 @5xl:pb-12 @5xl:pt-16" style={{ background: fundo, color: cor }}>
      <div className="@5xl:mx-auto @5xl:grid @5xl:max-w-[1152px] @5xl:grid-cols-[1.6fr_1fr_1fr] @5xl:gap-16">
      <div className="@5xl:pt-1">{marca}</div>
      <div className="mt-7 grid grid-cols-2 gap-5 text-[12.5px] @5xl:contents @5xl:text-[15px]">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.2em]" style={{ color: acento }}>Navegue</p>
          <ul className="mt-2.5 grid gap-1.5" style={{ color: suave }}>{nav.map((n) => <li key={n}>{n}</li>)}</ul>
        </div>
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.2em]" style={{ color: acento }}>Contato</p>
          <ul className="mt-2.5 grid gap-1.5" style={{ color: suave }}>
            <li className="flex items-center gap-1.5"><MessageCircle aria-hidden="true" className="size-3.5 shrink-0" /> WhatsApp</li>
            <li className="flex items-start gap-1.5"><MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" /> {enderecoDe(lead, cidade)}</li>
          </ul>
        </div>
      </div>
      </div>
      <p className="mt-8 border-t pt-4 text-[11px] @5xl:mx-auto @5xl:mt-12 @5xl:max-w-[1152px] @5xl:text-[13px]" style={{ borderColor: linha, color: suave }}>
        {lead.nome} · {cidade} · Site feito por BN Digital
      </p>
    </footer>
  );
}
