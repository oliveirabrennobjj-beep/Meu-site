import type { CSSProperties } from "react";
import { ArrowRight, MapPin, Menu, MessageCircle, Package, Search, ShoppingBag } from "lucide-react";
import type { Subnicho } from "../leads";
import { Botao, Diferenciais, Rodape, cartoesDe, fatosBasicos, fotoDe, iniciais, luz, realce, someCartao, enderecoDe, type PropsModelo } from "./partes";

// Mercado, depósito de bebidas, gás e água, açougue, hortifrúti. Base: o site do Depósito do Gordinho
// (v3 editorial): barra escura no topo, marca em serifa caixa alta, capa em duas fotos, diferenciais
// com ícone fino, categorias em círculo, preferidos da casa, como pedir, história e onde fica.

const CREME = "#f7f4ef";
const ESTUDIO = "#f0ece5";
const TINTA = "#1a1a1a";
const CINZA = "#5a5650";
const LINHA = "#e2ddd3";
const GRAFITE = "#161412";
const NAV = ["Início", "Categorias", "Como pedir", "Onde fica"];

/** Mercado, bebidas, gás e água usam o dourado do Gordinho; os outros, a cor do próprio tema. */
const DOURADOS = ["bebidas", "gasagua"];
export const douradoDe = (ramo: string, sub: Subnicho | null) => ramo === "mercado" && (!sub || DOURADOS.includes(sub.id));

export function ModeloBebidas({ lead, t, capa, onCapaErro, ramoNome, cidade, demo, dourado }: PropsModelo & { dourado: boolean }) {
  const ouro = dourado ? "#c9a03d" : t.destaque;
  // Cor clara (amarelo de obra) não dá pra ler no creme: escurece só o texto.
  const ouroTexto = dourado ? "#86671b" : luz(t.destaque) > 0.4 ? `color-mix(in srgb, ${t.destaque} 55%, #000)` : t.destaque;
  const ouroEscuro = dourado ? "#d9b65a" : realce(t.destaque, 0.3);
  const serif: CSSProperties = { fontFamily: `"Cormorant Garamond", Georgia, serif`, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.01em" };
  const olho = "text-[10.5px] font-bold uppercase tracking-[0.24em]";
  const zap = demo(`este botão abre a conversa com a ${lead.nome} no WhatsApp, com o pedido escrito.`);
  const ver = demo("este botão abre a lista completa, com as fotos e os preços de vocês.");
  const cartoes = cartoesDe(t);
  const [d1, d2] = t.destaques ?? [[t.servicos[0][0], t.servicos[0][1]], [t.servicos[1][0], t.servicos[1][1]]];

  const marca = (cor: string) => (
    <span className="flex min-w-0 items-center gap-3">
      <span className="grid size-12 shrink-0 place-items-center rounded-full text-[17px]" style={{ ...serif, background: GRAFITE, color: ouroEscuro }}>
        {iniciais(lead.nome)}
      </span>
      <span className="min-w-0">
        <span className="line-clamp-2 block text-[19px] leading-[1.02] [overflow-wrap:anywhere]" style={{ ...serif, color: cor }}>{lead.nome}</span>
        <span className="mt-1 block truncate text-[9.5px] font-bold uppercase tracking-[0.22em]" style={{ color: cor === TINTA ? ouroTexto : ouroEscuro }}>{ramoNome}</span>
      </span>
    </span>
  );

  // `dividido`: no computador, texto no escuro à esquerda e a foto só na metade direita (foto pequena não estica).
  const Tile = ({ foto, olhinho, titulo, texto, acao, classe = "", dividido = false }: { foto: string; olhinho: string; titulo: string; texto: string; acao: string; classe?: string; dividido?: boolean }) => (
    <div className={`relative mx-4 overflow-hidden @5xl:mx-0 ${classe}`} style={{ background: GRAFITE, color: "#ffffff" }}>
      <img src={foto} alt="" width={720} height={540} className={`absolute inset-0 h-full w-full object-cover ${dividido ? "@5xl:left-auto @5xl:w-[50%]" : ""}`} />
      <div aria-hidden="true" className={`absolute inset-0 ${dividido ? "@5xl:hidden" : ""}`} style={{ background: `linear-gradient(180deg, ${GRAFITE}33 0%, ${GRAFITE}e6 78%)` }} />
      {dividido && <div aria-hidden="true" className="absolute inset-0 hidden @5xl:block" style={{ background: `linear-gradient(90deg, ${GRAFITE} 50%, ${GRAFITE}00 64%)` }} />}
      <div className={`relative flex min-h-[300px] flex-col justify-end px-6 pb-7 @5xl:h-full @5xl:min-h-[360px] @5xl:px-10 @5xl:pb-10 ${dividido ? "@5xl:max-w-[50%] @5xl:justify-center @5xl:px-14" : ""}`}>
        <p className={`${olho} @5xl:text-[12px]`} style={{ color: ouroEscuro }}>{olhinho}</p>
        <p className="mt-2 text-[36px] leading-[0.98] @5xl:text-[48px]" style={serif}>{titulo}</p>
        <p className="mt-2 max-w-[30ch] text-[14px] leading-relaxed @5xl:text-[16px]" style={{ color: "#ffffffcc" }}>{texto}</p>
        <button type="button" onClick={ver} className="mt-4 inline-flex items-center gap-2 self-start text-[12px] font-bold uppercase tracking-[0.16em]">
          {acao} <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ background: CREME, color: TINTA }}>
      <p className="px-4 py-2.5 text-center text-[10.5px] font-semibold uppercase tracking-[0.18em] @5xl:text-[12px]" style={{ background: GRAFITE, color: "#ffffffd9" }}>
        Pedidos pelo WhatsApp · {cidade}
      </p>
      <header className="flex items-center justify-between gap-3 border-b px-4 py-4 @5xl:px-16 @5xl:py-5" style={{ background: "#ffffff", borderColor: LINHA }}>
        {marca(TINTA)}
        <nav aria-label="Menu do site" className="hidden gap-9 text-[12.5px] font-bold uppercase tracking-[0.18em] @5xl:flex">
          {NAV.map((n, i) => <span key={n} className="pb-1" style={i === 0 ? { boxShadow: `inset 0 -2px 0 ${ouro}` } : { color: CINZA }}>{n}</span>)}
        </nav>
        <Botao onClick={zap} fundo={GRAFITE} cor="#ffffff" className="hidden @5xl:inline-flex">Pedir no WhatsApp</Botao>
        <span className="flex shrink-0 items-center gap-4 @5xl:hidden" style={{ color: TINTA }}>
          <Search aria-hidden="true" className="size-[18px]" strokeWidth={1.6} />
          <ShoppingBag aria-hidden="true" className="size-[18px]" strokeWidth={1.6} />
          <Menu aria-hidden="true" className="size-5" strokeWidth={1.6} />
        </span>
      </header>

      {/* Capa: foto grande com o título. No computador, as duas fotos lado a lado (como o Gordinho). */}
      <div className="@5xl:mx-auto @5xl:mt-8 @5xl:grid @5xl:max-w-[1280px] @5xl:grid-cols-[1.55fr_1fr] @5xl:gap-5 @5xl:px-16">
      <section className="relative mx-4 mt-5 overflow-hidden @5xl:mx-0 @5xl:mt-0" style={{ background: GRAFITE, color: "#ffffff" }}>
        <img src={capa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={720} height={900} className="absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${GRAFITE}d9 0%, ${GRAFITE}80 45%, ${GRAFITE}f0 100%)` }} />
        <div className="relative flex min-h-[540px] flex-col px-6 pb-8 pt-10 @5xl:min-h-[600px] @5xl:px-12 @5xl:pb-12 @5xl:pt-14">
          <p className={`${olho} @5xl:text-[12px]`} style={{ color: ouroEscuro }}>{ramoNome} em {cidade}</p>
          <h1 className="mt-4 text-[44px] leading-[0.95] [overflow-wrap:anywhere] @5xl:max-w-[620px] @5xl:text-[76px]" style={serif}>
            {t.titulo[0].replace(/,$/, "")} {t.titulo[1]}
          </h1>
          <p className="mt-4 max-w-[30ch] text-[15px] leading-relaxed @5xl:mt-6 @5xl:text-[18px]" style={{ color: "#ffffffd9" }}>{t.chamada}</p>
          <div className="mt-auto grid gap-2.5 pt-8 @5xl:flex @5xl:gap-4">
            <Botao onClick={zap} fundo={ouro} cor={dourado ? TINTA : t.noDestaque} className="w-full justify-between @5xl:w-auto">Pedir no WhatsApp</Botao>
            <Botao onClick={ver} cor="#ffffff" contorno seta={false} className="w-full @5xl:w-auto">Ver produtos</Botao>
          </div>
        </div>
      </section>

      <div className="mt-4 @5xl:mt-0">
        <Tile foto={fotoDe(t, 2)} olhinho="Escolha da casa" titulo={d1[0]} texto={d1[1]} acao={`Ver ${d1[0].toLowerCase()}`} classe="@5xl:h-full" />
      </div>
      </div>

      {/* Diferenciais */}
      <section className="mt-6 border-y @5xl:mt-10" style={{ borderColor: LINHA }}>
        <Diferenciais
          itens={fatosBasicos(lead, cidade, [Package, "Pedido fácil", "Escolha e mande no WhatsApp"])}
          corIcone={ouro}
          corTexto={TINTA}
          corSuave={CINZA}
          linha={LINHA}
        />
      </section>

      {/* Categorias */}
      <section className="px-5 pb-10 pt-12 @5xl:mx-auto @5xl:max-w-[1280px] @5xl:px-16 @5xl:pb-16 @5xl:pt-20">
        <p className={`${olho} @5xl:text-[12px]`} style={{ color: ouroTexto }}>Navegue por tipo</p>
        <div className="mt-2 flex items-end justify-between gap-3">
          <h2 className="text-[40px] leading-none @5xl:text-[56px]" style={serif}>Categorias</h2>
          <button type="button" onClick={ver} className="inline-flex shrink-0 items-center gap-1.5 pb-1.5 text-[11.5px] font-bold uppercase tracking-[0.16em]">
            Ver todas <ArrowRight aria-hidden="true" className="size-3.5" />
          </button>
        </div>
        <ul className="mt-7 grid grid-cols-4 gap-2 @5xl:mt-10 @5xl:gap-8">
          {cartoes.map((c) => {
            const Icone = c.icone;
            return (
              <li key={c.nome} className="flex flex-col items-center gap-2.5 text-center">
                <span className="grid size-[72px] place-items-center rounded-full @5xl:size-[136px]" style={{ background: ESTUDIO, color: ouroTexto }}>
                  <Icone aria-hidden="true" className="size-7 @5xl:size-12" strokeWidth={1.3} />
                </span>
                <span className="text-[10.5px] font-bold uppercase leading-tight tracking-[0.08em] @5xl:text-[14px]">{c.nome}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Preferidos da casa */}
      <section className="px-4 pb-12 pt-11 @5xl:px-16 @5xl:pb-20 @5xl:pt-20" style={{ background: ESTUDIO }}>
        <div className="@5xl:mx-auto @5xl:max-w-[1152px]">
        <p className={`${olho} px-1 @5xl:text-[12px]`} style={{ color: ouroTexto }}>Mais pedidos</p>
        <h2 className="mt-2 px-1 text-[40px] leading-[0.95] @5xl:text-[56px]" style={serif}>Os preferidos da casa</h2>
        <ul className="mt-7 grid grid-cols-2 gap-x-3 gap-y-6 @5xl:mt-10 @5xl:grid-cols-4 @5xl:gap-x-6">
          {cartoes.map((c) => (
            <li key={c.nome} className="flex flex-col">
              <img src={c.foto} alt="" width={480} height={480} onError={someCartao} className="aspect-[4/5] w-full object-cover" style={{ background: "#ffffff" }} />
              <span className="mt-3 text-[20px] leading-[1.02] @5xl:mt-4 @5xl:text-[26px]" style={serif}>{c.nome}</span>
              <span className="mt-1 text-[12.5px] leading-snug @5xl:text-[15px]" style={{ color: CINZA }}>{c.linha}</span>
              <button type="button" onClick={zap} className="mt-2.5 inline-flex items-center gap-1.5 self-start text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: ouroTexto }}>
                Peça no WhatsApp <ArrowRight aria-hidden="true" className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-8 px-1 text-[12.5px] @5xl:text-[14px]" style={{ color: CINZA }}>Valores e disponibilidade pelo WhatsApp.</p>
        </div>
      </section>

      <div className="pt-4 @5xl:mx-auto @5xl:max-w-[1280px] @5xl:px-16 @5xl:pt-16">
        <Tile foto={fotoDe(t, 4)} olhinho="Também tem" titulo={d2[0]} texto={d2[1]} acao="Pedir agora" classe="@5xl:min-h-[380px]" dividido />
      </div>

      {/* Como pedir: é uma sequência de verdade, então numerada */}
      <section className="px-5 pb-12 pt-14 @5xl:mx-auto @5xl:max-w-[1280px] @5xl:px-16 @5xl:pb-20 @5xl:pt-20">
        <p className={`${olho} @5xl:text-[12px]`} style={{ color: ouroTexto }}>Simples assim</p>
        <h2 className="mt-2 text-[40px] leading-none @5xl:text-[56px]" style={serif}>Como pedir</h2>
        <ol className="mt-7 grid gap-6 @5xl:mt-10 @5xl:grid-cols-3 @5xl:gap-10">
          {[
            ["Escolha o que quer", "Veja as categorias e os preferidos da casa."],
            ["Mande no WhatsApp", "O pedido já vai escrito, é só enviar."],
            ["Combine com a loja", "Pagamento e como receber, direto com a gente."],
          ].map(([titulo, texto], i) => (
            <li key={titulo} className="grid grid-cols-[56px_1fr] items-baseline border-t pt-5" style={{ borderColor: LINHA }}>
              <span className="text-[40px] leading-none" style={{ ...serif, color: ouro }}>{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="block text-[13px] font-bold uppercase tracking-[0.14em] @5xl:text-[14.5px]">{titulo}</span>
                <span className="mt-1 block text-[14px] leading-relaxed @5xl:text-[15.5px]" style={{ color: CINZA }}>{texto}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* Nossa história */}
      {/* No computador, a história e o "onde fica" lado a lado */}
      <div className="@5xl:mx-auto @5xl:grid @5xl:max-w-[1280px] @5xl:grid-cols-[1.4fr_1fr] @5xl:items-stretch @5xl:gap-8 @5xl:px-16 @5xl:pb-20">
      <section className="px-5 pb-12 @5xl:grid @5xl:grid-cols-2 @5xl:items-center @5xl:gap-8 @5xl:px-0 @5xl:pb-0">
        <img src={capa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={720} height={720} className="aspect-[4/3] w-full object-cover @5xl:aspect-[4/5]" />
        <div>
        <p className={`${olho} mt-8 @5xl:mt-0 @5xl:text-[12px]`} style={{ color: ouroTexto }}>Nossa história</p>
        <h2 className="mt-2 text-[36px] leading-[0.98] @5xl:text-[44px]" style={serif}>{t.sobre[0]} {t.sobre[1]}</h2>
        <p className="mt-3 max-w-[36ch] text-[14.5px] leading-relaxed @5xl:text-[16px]" style={{ color: CINZA }}>
          Aqui entra a história da {lead.nome}, com as fotos da loja e de quem atende vocês todo dia.
        </p>
        </div>
      </section>

      {/* Onde fica */}
      <section className="mx-4 mb-12 border px-5 py-7 @5xl:mx-0 @5xl:mb-0 @5xl:flex @5xl:flex-col @5xl:justify-center @5xl:px-10 @5xl:py-10" style={{ borderColor: LINHA, background: "#ffffff" }}>
        <p className={`${olho} @5xl:text-[12px]`} style={{ color: ouroTexto }}>Venha até a gente</p>
        <h2 className="mt-2 text-[36px] leading-none @5xl:text-[44px]" style={serif}>Onde fica</h2>
        <p className="mt-4 flex items-start gap-2 text-[14.5px] leading-relaxed">
          <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0" style={{ color: ouro }} /> {enderecoDe(lead, cidade)}
        </p>
        <div className="mt-5 grid gap-2.5">
          <Botao onClick={demo("este botão mostra a rota no Google Maps.")} cor={TINTA} contorno className="w-full justify-between">Abrir no mapa</Botao>
          <Botao onClick={zap} fundo={GRAFITE} cor="#ffffff" className="w-full justify-between">
            <span className="inline-flex items-center gap-2"><MessageCircle aria-hidden="true" className="size-4" /> Chamar no WhatsApp</span>
          </Botao>
        </div>
      </section>
      </div>

      <Rodape lead={lead} cidade={cidade} fundo={GRAFITE} cor="#ffffff" suave="#ffffffa6" acento={ouroEscuro} nav={NAV} linha="#ffffff1f" marca={marca("#ffffff")} />
    </div>
  );
}
