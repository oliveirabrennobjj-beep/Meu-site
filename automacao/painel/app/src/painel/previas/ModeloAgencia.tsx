import type { CSSProperties } from "react";
import { ArrowRight, Facebook, Instagram, Menu, MessageCircle, Phone, Star } from "lucide-react";
import { Botao, cartoesDe, enderecoDe, fatosBasicos, fotoDe, luz, notaDe, realce, someCartao, tintaSobre, type PropsModelo } from "./partes";

// Prévia "de agência": o print de um site de computador inteiro, na ordem dos prompts que o Brenno
// mandou (menu no centro, capa com foto cheia, vantagens, serviços com foto, sobre dividido,
// 2 banners, galeria, reserva, avaliações, chamada final e rodapé em 4 colunas).
// Três peles: escuro premium (condensada em caixa alta), claro editorial (serifa no creme) e
// luxo (serifa, dourado e um escuro rico alternando com creme).
// Nada inventado: sem preço, sem depoimento, sem "+10 anos". Números só os reais do Google.

export type Pele = "escuro" | "claro" | "luxo";
export type Trocas = { capa?: string; servicos?: (string | undefined)[]; sobre?: string; galeria?: (string | undefined)[] };

const NAV = ["Início", "Sobre", "Serviços", "Galeria", "Contato"];
const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const HORAS = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"];

const hex = (c: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(c.trim());
  const v = m ? parseInt(m[1], 16) : 0x777777;
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
};
/** Mistura duas cores #rrggbb (p = quanto de `b`). */
function misturar(a: string, b: string, p: number) {
  const [x, y] = [hex(a), hex(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * p).toString(16).padStart(2, "0")).join("")}`;
}
/** O escuro rico do luxo pelo matiz da cor do tema: vinho, esmeralda, marinho ou carvão. */
function escuroRico(c: string) {
  const [r, g, b] = hex(c).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max - min < 0.12) return "#1c1b1d";
  const h = max === r ? ((g - b) / (max - min) + 6) % 6 : max === g ? (b - r) / (max - min) + 2 : (r - g) / (max - min) + 4;
  if (h < 0.7 || h >= 5.2) return "#3a1420";
  if (h < 3.4 && h >= 1.4) return "#0e3a30";
  if (h >= 3.4) return "#14233c";
  return "#3a1420";
}

function paleta(pele: Pele, cor: string) {
  if (pele === "escuro") {
    const destaque = luz(cor) < 0.14 ? realce(cor, 0.3) : cor;
    return {
      fundo: "#0d0d0e", alt: "#141516", cartao: "#17181a", tinta: "#f3f0ea", suave: "rgba(243,240,234,.62)", linha: "rgba(255,255,255,.1)",
      destaque, noDestaque: tintaSobre(destaque), noEscuro: destaque, escuro: "#08090a", veu: "#0d0d0e", sombra: "none",
    };
  }
  if (pele === "claro") {
    const sobrio = misturar(cor, "#1e1b17", luz(cor) > 0.3 ? 0.55 : 0.2);
    return {
      fundo: "#f6f2eb", alt: "#efe8dd", cartao: "#ffffff", tinta: "#1e1b17", suave: "rgba(30,27,23,.64)", linha: "rgba(30,27,23,.12)",
      destaque: sobrio, noDestaque: tintaSobre(sobrio), noEscuro: realce(cor, 0.36), escuro: "#1e1b17", veu: "#15120e",
      sombra: "0 24px 48px -32px rgba(30,27,23,.35)",
    };
  }
  const rico = escuroRico(cor);
  return {
    fundo: "#f4eee4", alt: "#ece4d6", cartao: "#ffffff", tinta: "#211b16", suave: "rgba(33,27,22,.64)", linha: "rgba(33,27,22,.12)",
    destaque: "#9c7a3c", noDestaque: "#ffffff", noEscuro: "#d4b06c", escuro: rico, veu: rico, sombra: "0 24px 48px -32px rgba(33,27,22,.4)",
  };
}

export function ModeloAgencia({ lead, t, capa, onCapaErro, ramoNome, cidade, demo, pele, agenda, trocas = {} }: PropsModelo & { pele: Pele; agenda: boolean; trocas?: Trocas }) {
  const p = paleta(pele, t.destaque);
  const serifa = pele !== "escuro";
  const titulo: CSSProperties = serifa
    ? { fontFamily: `"Cormorant Garamond", Georgia, serif`, fontWeight: 600, letterSpacing: "-0.01em" }
    : { fontFamily: `"Anton", "Oswald", sans-serif`, fontWeight: 400, textTransform: "uppercase", letterSpacing: "0.01em" };
  const italico: CSSProperties = serifa ? { fontStyle: "italic" } : {};
  const etiqueta = "text-[11px] font-semibold uppercase tracking-[0.3em] @5xl:text-[12.5px]";
  const claroSobre = "#fbf8f2";
  const zap = demo(`este botão abre a conversa com a ${lead.nome} no WhatsApp.`);
  const mapa = demo("este botão mostra a rota no Google Maps.");
  const mais = demo("este link abre a página do serviço, com fotos e detalhes.");
  const cartoes = cartoesDe(t).map((c, i) => ({ ...c, foto: trocas.servicos?.[i] ?? c.foto }));
  const n = notaDe(lead);
  const [d1, d2]: [string, string][] = t.destaques ?? [[t.servicos[0][0], t.servicos[0][1]], [t.servicos[1][0], t.servicos[1][1]]];
  const fotoCapa = trocas.capa ?? capa;
  const fotoSobre = trocas.sobre ?? fotoDe(t, 2);
  const galeria = [fotoDe(t, 2), fotoDe(t, 3), fotoDe(t, 4), fotoCapa].map((f, i) => trocas.galeria?.[i] ?? f);
  const btnGrande = "@5xl:min-h-[58px] @5xl:px-9 @5xl:text-[13.5px]";

  // Números da capa: só os reais (nota do Google) e frases que valem pro ramo.
  const confianca: [string, string][] = [];
  if (n.tem) confianca.push([n.nota, "nota no Google"]);
  if (n.tem && lead.avaliacoes) confianca.push([lead.avaliacoes.toLocaleString("pt-BR"), "avaliações no Google"]);
  confianca.push(["WhatsApp", "atendimento direto"]);
  for (const d of [d1, d2]) if (confianca.length < 4) confianca.push([d[0], d[1]]);

  const vantagens = fatosBasicos(lead, cidade, [cartoes[0].icone, cartoes[0].nome, cartoes[0].linha]);

  const marca = (cor: string) => (
    <span className="min-w-0 truncate text-[24px] leading-none @5xl:text-[30px]" style={{ ...titulo, color: cor }}>
      {lead.nome}
    </span>
  );
  const h2 = (texto: string, destaque: string, cor: string, corDestaque: string, centro = false) => (
    <h2 className={`mt-4 text-[38px] leading-[1] @5xl:mt-5 @5xl:text-[72px] @5xl:leading-[0.98] ${centro ? "text-center" : ""}`} style={{ ...titulo, color: cor }}>
      {texto} <span style={{ ...italico, color: corDestaque }}>{destaque}</span>
    </h2>
  );
  const wrap = "mx-auto w-full max-w-[1312px] px-5 @5xl:px-16";

  return (
    <div style={{ background: p.fundo, color: p.tinta }}>
      {/* Capa: foto cheia, menu por cima */}
      <section className="relative overflow-hidden" style={{ background: p.veu, color: claroSobre }}>
        <img src={fotoCapa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={1080} height={1350} className="absolute inset-0 h-full w-full object-cover" style={{ background: t.mancha }} />
        <div aria-hidden="true" className="absolute inset-0 @5xl:hidden" style={{ background: `linear-gradient(180deg, ${p.veu}e6 0%, ${p.veu}99 30%, ${p.veu}b3 60%, ${p.veu}f2 100%)` }} />
        <div aria-hidden="true" className="absolute inset-0 hidden @5xl:block" style={{ background: `linear-gradient(90deg, ${p.veu}f2 0%, ${p.veu}b8 38%, ${p.veu}33 72%, ${p.veu}1a 100%), linear-gradient(180deg, ${p.veu}cc 0%, ${p.veu}00 22%, ${p.veu}00 70%, ${p.veu}e6 100%)` }} />
        <header className={`${wrap} relative flex items-center justify-between gap-4 pt-5 @5xl:grid @5xl:grid-cols-[1fr_auto_1fr] @5xl:pt-9`}>
          {marca(claroSobre)}
          <nav aria-label="Menu" className="hidden items-center gap-10 text-[12.5px] font-semibold uppercase tracking-[0.2em] @5xl:flex">
            {NAV.map((x, i) => (
              <span key={x} className="pb-1" style={i === 0 ? { boxShadow: `inset 0 -1.5px 0 ${p.noEscuro}` } : { color: "rgba(251,248,242,.78)" }}>{x}</span>
            ))}
          </nav>
          <span className="flex items-center justify-end gap-5">
            <Instagram aria-hidden="true" className="hidden size-[19px] @5xl:block" strokeWidth={1.4} />
            <Phone aria-hidden="true" className="hidden size-[18px] @5xl:block" strokeWidth={1.4} />
            <Botao onClick={zap} fundo={p.noEscuro} cor={tintaSobre(p.noEscuro)} seta={false} className="hidden @5xl:inline-flex">{t.botao}</Botao>
            <Menu aria-hidden="true" className="size-6 @5xl:hidden" strokeWidth={1.5} />
          </span>
        </header>
        <div className={`${wrap} relative flex min-h-[620px] flex-col pb-8 pt-24 @5xl:min-h-[900px] @5xl:pb-14 @5xl:pt-40`}>
          <p className={etiqueta} style={{ color: p.noEscuro }}>{ramoNome} em {cidade}</p>
          <h1
            className={`mt-5 max-w-[13ch] [overflow-wrap:break-word] @5xl:mt-7 ${serifa ? "text-[52px] leading-[0.98] @5xl:text-[120px] @5xl:leading-[0.92]" : "text-[56px] leading-[0.94] @5xl:text-[136px] @5xl:leading-[0.9]"}`}
            style={titulo}
          >
            <span className="block">{t.titulo[0].replace(/,\s*$/, "")}</span>
            <span className="block" style={{ ...italico, color: p.noEscuro }}>{t.titulo[1]}</span>
          </h1>
          <p className="mt-5 max-w-[34ch] text-[15.5px] leading-relaxed @5xl:mt-8 @5xl:max-w-[44ch] @5xl:text-[20px]" style={{ color: "rgba(251,248,242,.84)" }}>{t.chamada}</p>
          <div className="mt-7 flex flex-wrap gap-3 @5xl:mt-11 @5xl:gap-4">
            <Botao onClick={zap} fundo={p.noEscuro} cor={tintaSobre(p.noEscuro)} className={btnGrande}>{t.botao}</Botao>
            <Botao onClick={demo("este botão leva pra lista de serviços.")} cor={claroSobre} contorno seta={false} className={btnGrande}>Ver serviços</Botao>
          </div>
          <ul className="mt-auto grid grid-cols-2 gap-x-6 gap-y-5 border-t pt-6 @5xl:grid-cols-4 @5xl:gap-x-10 @5xl:pt-9" style={{ borderColor: "rgba(251,248,242,.22)" }}>
            {confianca.map(([valor, rotulo]) => (
              <li key={valor} className="min-w-0">
                <span
                  className={`block leading-none ${/\d/.test(valor) ? (serifa ? "text-[34px] @5xl:text-[52px]" : "text-[32px] @5xl:text-[48px]") : serifa ? "text-[22px] leading-[1.05] @5xl:text-[30px]" : "text-[20px] leading-[1.05] @5xl:text-[28px]"}`}
                  style={titulo}
                >
                  {valor}
                </span>
                <span className="mt-2 block text-[11px] font-semibold uppercase tracking-[0.18em] @5xl:text-[12px]" style={{ color: "rgba(251,248,242,.66)" }}>{rotulo}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Vantagens: 4 colunas com ícone de linha fino (no luxo, dentro de um círculo fino) */}
      <section style={{ background: pele === "escuro" ? p.alt : p.cartao }}>
        <ul className={`${wrap} grid grid-cols-2 py-6 @5xl:grid-cols-4 @5xl:py-12`}>
          {vantagens.map(([Icone, nome, linha], i) => (
            <li key={nome} className={`flex gap-4 px-2 py-4 @5xl:px-8 @5xl:py-2 ${pele === "luxo" ? "flex-col items-center text-center" : "items-start"} ${i % 2 ? "border-l" : ""} ${i === 2 ? "@5xl:border-l" : ""} ${i === 0 ? "@5xl:pl-0" : ""}`} style={{ borderColor: p.linha }}>
              {pele === "luxo" ? (
                <span className="grid size-14 shrink-0 place-items-center rounded-full @5xl:size-[72px]" style={{ boxShadow: `inset 0 0 0 1px ${p.destaque}80`, color: p.destaque }}>
                  <Icone aria-hidden="true" className="size-6 @5xl:size-7" strokeWidth={1.1} />
                </span>
              ) : (
                <Icone aria-hidden="true" className="mt-0.5 size-6 shrink-0 @5xl:size-8" strokeWidth={1.2} style={{ color: p.destaque }} />
              )}
              <span className="min-w-0">
                <span className={`block leading-tight ${serifa ? "text-[19px] @5xl:text-[25px]" : "text-[13px] font-bold uppercase tracking-[0.14em] @5xl:text-[14.5px]"}`} style={serifa ? titulo : undefined}>{nome}</span>
                <span className="mt-1 block text-[12.5px] leading-snug @5xl:mt-1.5 @5xl:text-[15px]" style={{ color: p.suave }}>{linha}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Serviços: 4 cartões com foto */}
      <section className="py-16 @5xl:py-32">
        <div className={wrap}>
          <div className="@5xl:flex @5xl:items-end @5xl:justify-between @5xl:gap-16">
            <div>
              <p className={etiqueta} style={{ color: p.destaque }}>{t.roteiro}</p>
              {h2(pele === "escuro" ? "O que a" : "Nossos", pele === "escuro" ? "gente faz" : "serviços", p.tinta, p.destaque)}
            </div>
            <button type="button" onClick={mais} className="mt-5 inline-flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.18em] @5xl:mt-0 @5xl:shrink-0 @5xl:pb-3 @5xl:text-[13px]" style={{ color: p.destaque }}>
              Ver todos <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          </div>
          <ul className="mt-9 grid grid-cols-2 gap-3 @5xl:mt-16 @5xl:grid-cols-4 @5xl:gap-7">
            {cartoes.map((c) => (
              <li key={c.nome} className="group flex flex-col overflow-hidden rounded-[3px]" style={{ background: p.cartao, boxShadow: p.sombra }}>
                <span className="block overflow-hidden">
                  <img src={c.foto} alt="" width={480} height={600} onError={someCartao} className="aspect-[4/5] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                </span>
                <span className="flex flex-1 flex-col px-3.5 pb-4 pt-3.5 @5xl:px-6 @5xl:pb-6 @5xl:pt-5">
                  <span className={`block leading-tight ${serifa ? "text-[21px] @5xl:text-[30px]" : "text-[19px] @5xl:text-[26px]"}`} style={titulo}>{c.nome}</span>
                  <span className="mt-1 flex-1 text-[12.5px] leading-snug @5xl:mt-2 @5xl:text-[15px]" style={{ color: p.suave }}>{c.linha}</span>
                  <span className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 whitespace-nowrap border-t pt-3 text-[11px] font-bold uppercase tracking-[0.14em] @5xl:mt-5 @5xl:pt-4 @5xl:text-[12px]" style={{ borderColor: p.linha }}>
                    <span style={{ color: p.suave }}>Consultar</span>
                    <button type="button" onClick={mais} className="inline-flex items-center gap-1.5" style={{ color: p.destaque }}>
                      Saiba mais <ArrowRight aria-hidden="true" className="size-3.5" />
                    </button>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Sobre: foto grande de um lado, texto e números reais do outro */}
      <section className="py-16 @5xl:py-32" style={pele === "claro" ? { background: p.alt } : { background: pele === "luxo" ? p.escuro : p.alt, color: claroSobre }}>
        <div className={`${wrap} @5xl:grid @5xl:grid-cols-2 @5xl:items-center @5xl:gap-24`}>
          <img src={fotoSobre} alt="" width={1080} height={810} onError={someCartao} className="aspect-[4/3] w-full rounded-[3px] object-cover @5xl:aspect-[4/4.6]" />
          <div className="mt-9 @5xl:mt-0">
            <p className={etiqueta} style={{ color: pele === "claro" ? p.destaque : p.noEscuro }}>Sobre a {lead.nome}</p>
            {h2(t.sobre[0], t.sobre[1], pele === "claro" ? p.tinta : claroSobre, pele === "claro" ? p.destaque : p.noEscuro)}
            <p className="mt-5 max-w-[42ch] text-[15px] leading-relaxed @5xl:mt-7 @5xl:text-[18px]" style={{ color: pele === "claro" ? p.suave : "rgba(251,248,242,.72)" }}>
              Aqui entra a história de vocês: quem está à frente, como tudo começou e o cuidado que a {lead.nome} tem com cada cliente.
            </p>
            <ul className="mt-9 grid grid-cols-2 gap-6 border-t pt-7 @5xl:mt-12 @5xl:gap-10 @5xl:pt-10" style={{ borderColor: pele === "claro" ? p.linha : "rgba(251,248,242,.18)" }}>
              {(n.tem ? confianca.slice(0, 2) : [d1, d2]).map(([valor, rotulo]) => (
                <li key={valor} className="min-w-0">
                  <span className={`block leading-none ${n.tem ? (serifa ? "text-[52px] @5xl:text-[84px]" : "text-[52px] @5xl:text-[88px]") : serifa ? "text-[28px] @5xl:text-[40px]" : "text-[26px] @5xl:text-[38px]"}`} style={{ ...titulo, color: pele === "claro" ? p.destaque : p.noEscuro }}>{valor}</span>
                  <span className="mt-3 block text-[11px] font-semibold uppercase tracking-[0.18em] @5xl:text-[12.5px]" style={{ color: pele === "claro" ? p.suave : "rgba(251,248,242,.66)" }}>{rotulo}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Dois banners lado a lado */}
      <section className="py-16 @5xl:py-32">
        <div className={`${wrap} grid gap-3 @5xl:grid-cols-2 @5xl:gap-7`}>
          {[
            { foto: fotoDe(t, 1), nome: d1[0], linha: d1[1], acao: t.botao, clique: zap, rotulo: "Destaque da casa" },
            { foto: fotoDe(t, 3), nome: d2[0], linha: d2[1], acao: "Saiba mais", clique: mais, rotulo: "Também tem" },
          ].map((b) => (
            <div key={b.rotulo} className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-[3px] p-6 @5xl:min-h-[460px] @5xl:p-12" style={{ background: p.escuro, color: claroSobre }}>
              <img src={b.foto} alt="" width={1080} height={810} onError={someCartao} className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
              <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${p.veu}1a 20%, ${p.veu}e6 100%)` }} />
              <p className={`${etiqueta} relative`} style={{ color: p.noEscuro }}>{b.rotulo}</p>
              <p className={`relative mt-3 leading-[1] ${serifa ? "text-[34px] @5xl:text-[60px]" : "text-[36px] @5xl:text-[64px]"}`} style={titulo}>{b.nome}</p>
              <p className="relative mt-2 max-w-[34ch] text-[14px] @5xl:mt-3 @5xl:text-[17px]" style={{ color: "rgba(251,248,242,.8)" }}>{b.linha}</p>
              <Botao onClick={b.clique} cor={claroSobre} contorno className={`relative mt-6 self-start ${btnGrande}`}>{b.acao}</Botao>
            </div>
          ))}
        </div>
      </section>

      {/* Galeria em mosaico */}
      <section className="pb-16 @5xl:pb-32">
        <div className={wrap}>
          <p className={`${etiqueta} text-center`} style={{ color: p.destaque }}>Galeria</p>
          {h2("Por dentro da", lead.nome, p.tinta, p.destaque, true)}
          <div className="mt-9 grid grid-cols-2 gap-2 @5xl:mt-16 @5xl:grid-cols-4 @5xl:grid-rows-[300px_300px] @5xl:gap-4">
            <img src={galeria[0]} alt="" width={1080} height={810} onError={someCartao} className="col-span-2 aspect-[16/11] w-full rounded-[3px] object-cover @5xl:row-span-2 @5xl:aspect-auto @5xl:h-full" style={{ background: t.mancha }} />
            {galeria.slice(1).map((f, i) => (
              <img key={i} src={f} crossOrigin={i === 2 ? "anonymous" : undefined} alt="" width={480} height={480} onError={someCartao} className="aspect-square w-full rounded-[3px] object-cover @5xl:aspect-auto @5xl:h-full" />
            ))}
            <div className="flex aspect-square flex-col justify-between rounded-[3px] p-5 @5xl:aspect-auto @5xl:h-full @5xl:p-8" style={{ background: p.escuro, color: claroSobre }}>
              <Instagram aria-hidden="true" className="size-7 @5xl:size-9" strokeWidth={1.3} style={{ color: p.noEscuro }} />
              <span>
                <span className={`block leading-[1.05] ${serifa ? "text-[24px] @5xl:text-[34px]" : "text-[22px] @5xl:text-[32px]"}`} style={titulo}>Siga no Instagram</span>
                <span className="mt-2 block text-[12px] @5xl:text-[14px]" style={{ color: "rgba(251,248,242,.7)" }}>Novidades da {lead.nome} toda semana.</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Reserva (só nos ramos com horário marcado) */}
      {agenda && (
        <section className="py-16 @5xl:py-32" style={{ background: p.alt }}>
          <div className={wrap}>
            <p className={`${etiqueta} text-center`} style={{ color: p.destaque }}>Agenda online</p>
            {h2("Marque seu", "horário", p.tinta, p.destaque, true)}
            <div className="mx-auto mt-9 max-w-[940px] rounded-[4px] p-5 @5xl:mt-14 @5xl:p-14" style={{ background: p.cartao, boxShadow: p.sombra, color: p.tinta }}>
              <ol className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] @5xl:gap-5 @5xl:text-[12.5px]">
                {["Serviço", "Dia e hora", "Confirmar"].map((s, i) => (
                  <li key={s} className="flex flex-1 items-center gap-2.5 @5xl:gap-3.5" style={{ color: i ? p.suave : p.tinta }}>
                    <span className="grid size-7 shrink-0 place-items-center rounded-full text-[12px] @5xl:size-9 @5xl:text-[14px]" style={i ? { boxShadow: `inset 0 0 0 1px ${p.linha}` } : { background: p.destaque, color: p.noDestaque }}>{i + 1}</span>
                    <span className="truncate">{s}</span>
                    {i < 2 && <span aria-hidden="true" className="hidden h-px flex-1 @5xl:block" style={{ background: p.linha }} />}
                  </li>
                ))}
              </ol>
              <p className="mt-8 text-[12px] font-semibold uppercase tracking-[0.18em] @5xl:mt-12 @5xl:text-[13px]" style={{ color: p.suave }}>Escolha o serviço</p>
              <ul className="mt-3 flex flex-wrap gap-2 @5xl:mt-4 @5xl:gap-3">
                {cartoes.map((c, i) => (
                  <li key={c.nome} className="rounded-full px-4 py-2 text-[13px] font-medium @5xl:px-6 @5xl:py-3 @5xl:text-[15px]" style={i ? { boxShadow: `inset 0 0 0 1px ${p.linha}` } : { background: p.destaque, color: p.noDestaque }}>{c.nome}</li>
                ))}
              </ul>
              <p className="mt-7 text-[12px] font-semibold uppercase tracking-[0.18em] @5xl:mt-10 @5xl:text-[13px]" style={{ color: p.suave }}>Dia e horário</p>
              <ul className="mt-3 grid grid-cols-6 gap-1.5 text-center text-[12px] font-medium @5xl:mt-4 @5xl:gap-3 @5xl:text-[15px]">
                {DIAS.map((d, i) => (
                  <li key={d} className="rounded-full py-2 @5xl:py-3" style={i === 1 ? { background: p.destaque, color: p.noDestaque } : { boxShadow: `inset 0 0 0 1px ${p.linha}` }}>{d}</li>
                ))}
              </ul>
              <ul className="mt-2 grid grid-cols-3 gap-1.5 text-center text-[13px] font-medium @5xl:mt-3 @5xl:grid-cols-6 @5xl:gap-3 @5xl:text-[15px]">
                {HORAS.map((h, i) => (
                  <li key={h} className="rounded-full py-2 @5xl:py-3" style={i === 2 ? { background: p.destaque, color: p.noDestaque } : { boxShadow: `inset 0 0 0 1px ${p.linha}`, opacity: i === 4 ? 0.35 : 1 }}>{h}</li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t pt-6 @5xl:mt-12 @5xl:pt-8" style={{ borderColor: p.linha }}>
                <p className="text-[12px] @5xl:text-[13.5px]" style={{ color: p.suave }}>Dias e horários de exemplo.</p>
                <Botao onClick={zap} fundo={p.destaque} cor={p.noDestaque} className={btnGrande}>Confirmar no WhatsApp</Botao>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Avaliações: a nota real do Google; os comentários vêm do Google, nada inventado */}
      <section className="py-16 @5xl:py-32" style={pele === "claro" ? { background: p.cartao } : { background: pele === "luxo" ? p.escuro : p.fundo, color: claroSobre }}>
        <div className={wrap}>
          <div className="@5xl:flex @5xl:items-end @5xl:justify-between @5xl:gap-16">
            <div>
              <p className={etiqueta} style={{ color: pele === "claro" ? p.destaque : p.noEscuro }}>Avaliações</p>
              {h2("O que dizem", "no Google", pele === "claro" ? p.tinta : claroSobre, pele === "claro" ? p.destaque : p.noEscuro)}
            </div>
            {n.tem && (
              <p className="mt-6 flex items-end gap-4 @5xl:mt-0 @5xl:shrink-0">
                <span className="text-[56px] leading-[0.85] @5xl:text-[96px]" style={{ ...titulo, color: pele === "claro" ? p.destaque : p.noEscuro }}>{n.nota}</span>
                <span className="pb-1 text-[12px] font-semibold uppercase tracking-[0.16em] @5xl:text-[13px]" style={{ color: pele === "claro" ? p.suave : "rgba(251,248,242,.66)" }}>
                  <span className="mb-2 flex gap-1">{[0, 1, 2, 3, 4].map((i) => <Star key={i} aria-hidden="true" className="size-4" strokeWidth={1.2} fill={pele === "claro" ? p.destaque : p.noEscuro} stroke="none" />)}</span>
                  {n.avaliacoes || "no Google"}
                </span>
              </p>
            )}
          </div>
          <ul className="mt-9 grid gap-3 @5xl:mt-16 @5xl:grid-cols-3 @5xl:gap-7">
            {[
              "Aqui aparece a avaliação de um cliente de verdade, puxada direto do Google.",
              `Cada comentário que a ${lead.nome} recebe no Google pode entrar aqui, com o nome e as estrelas.`,
              "Quem chega pelo site já vê o que os clientes falam, antes mesmo de chamar no WhatsApp.",
            ].map((texto, i) => (
              <li key={i} className={`flex flex-col ${pele === "luxo" ? "border-t pt-8 @5xl:pt-10" : "rounded-[3px] p-6 @5xl:p-10"}`} style={pele === "luxo" ? { borderColor: "rgba(251,248,242,.2)" } : { background: pele === "claro" ? p.fundo : p.cartao }}>
                {pele === "luxo" && <span aria-hidden="true" className="text-[72px] leading-[0.6] @5xl:text-[110px]" style={{ ...titulo, color: p.noEscuro }}>“</span>}
                <span className={`flex gap-1 ${pele === "luxo" ? "mt-4" : ""}`}>{[0, 1, 2, 3, 4].map((s) => <Star key={s} aria-hidden="true" className="size-4 @5xl:size-[18px]" strokeWidth={1.2} stroke={pele === "claro" ? p.destaque : p.noEscuro} fill="none" />)}</span>
                <p className={`mt-5 flex-1 ${serifa ? "text-[20px] leading-snug @5xl:text-[27px]" : "text-[15px] leading-relaxed @5xl:text-[18px]"}`} style={serifa ? { ...titulo, ...italico, fontWeight: 600 } : undefined}>{texto}</p>
                <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.18em] @5xl:mt-8 @5xl:text-[12px]" style={{ color: pele === "claro" ? p.suave : "rgba(251,248,242,.6)" }}>Cliente no Google</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Chamada final */}
      <section style={pele === "escuro" ? { background: p.destaque, color: p.noDestaque } : pele === "claro" ? { background: p.destaque, color: p.noDestaque } : { background: p.fundo, color: p.tinta }}>
        <div className={`${wrap} py-14 @5xl:flex @5xl:items-center @5xl:justify-between @5xl:gap-16 @5xl:py-24 ${pele === "luxo" ? "text-center @5xl:flex-col @5xl:justify-center" : ""}`}>
          <div>
            <p className={`leading-[1] ${serifa ? "text-[40px] @5xl:text-[84px]" : "text-[44px] @5xl:text-[96px]"}`} style={{ ...titulo, ...(pele === "luxo" ? { color: p.tinta } : {}) }}>{t.cta[0]}</p>
            <p className={`mt-3 max-w-[44ch] text-[15px] leading-relaxed @5xl:mt-5 @5xl:text-[19px] ${pele === "luxo" ? "mx-auto" : ""}`} style={{ opacity: 0.82 }}>{t.cta[1]}</p>
          </div>
          <Botao
            onClick={zap}
            fundo={pele === "luxo" ? p.escuro : p.noDestaque}
            cor={pele === "luxo" ? "#ffffff" : tintaSobre(p.noDestaque)}
            seta={false}
            className={`mt-7 @5xl:mt-0 @5xl:shrink-0 ${pele === "luxo" ? "@5xl:mt-10" : ""} ${btnGrande}`}
          >
            <MessageCircle aria-hidden="true" className="size-4 @5xl:size-5" /> Chamar no WhatsApp
          </Botao>
        </div>
      </section>

      {/* Rodapé escuro em 4 colunas */}
      <footer style={{ background: pele === "luxo" ? p.escuro : p.escuro, color: "rgba(251,248,242,.72)" }}>
        <div className={`${wrap} grid gap-9 py-14 @5xl:grid-cols-[1.4fr_1fr_1.2fr_1fr] @5xl:gap-14 @5xl:py-24`}>
          <div>
            {marca(claroSobre)}
            <p className="mt-4 max-w-[34ch] text-[13.5px] leading-relaxed @5xl:mt-6 @5xl:text-[15px]">{t.sobre[0]} {t.sobre[1]}.</p>
            <span className="mt-6 flex gap-4" style={{ color: claroSobre }}>
              <Instagram aria-hidden="true" className="size-5" strokeWidth={1.4} />
              <Facebook aria-hidden="true" className="size-5" strokeWidth={1.4} />
              <MessageCircle aria-hidden="true" className="size-5" strokeWidth={1.4} />
            </span>
          </div>
          {(
            [
              ["Navegação", NAV],
              ["Contato", ["WhatsApp", enderecoDe(lead, cidade), "Como chegar"]],
              ["Horário", ["Consulte os horários pelo WhatsApp", "Instagram", "Facebook"]],
            ] as [string, string[]][]
          ).map(([titulo2, itens]) => (
            <div key={titulo2}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] @5xl:text-[12px]" style={{ color: p.noEscuro }}>{titulo2}</p>
              <ul className="mt-4 grid gap-2.5 text-[13.5px] @5xl:mt-6 @5xl:gap-3 @5xl:text-[15px]">
                {itens.map((x) => (
                  <li key={x}>{x === "Como chegar" ? <button type="button" onClick={mapa} className="underline underline-offset-4">{x}</button> : x}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={`${wrap} flex flex-wrap justify-between gap-3 border-t py-6 text-[12px] @5xl:text-[13px]`} style={{ borderColor: "rgba(251,248,242,.12)", color: "rgba(251,248,242,.5)" }}>
          <span>{lead.nome} · {cidade}</span>
          <span>Site feito por BN Digital</span>
        </div>
      </footer>
    </div>
  );
}
