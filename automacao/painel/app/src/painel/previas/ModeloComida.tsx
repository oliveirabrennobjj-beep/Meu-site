import type { CSSProperties } from "react";
import { Flame, Menu, Plus, ShoppingBag } from "lucide-react";
import {
  Botao, Diferenciais, Rodape, cartoesDe, fatosBasicos, fotoDe, iniciais, realce, someCartao, tintaSobre, type PropsModelo,
} from "./partes";

// Comida (hambúrguer, pizza, açaí, restaurante, padaria). Referências: Burger Bros (Pinterest),
// Best Bull e Carvão (sites do Brenno). Capa escura com título grande, uma nota escrita à mão,
// categorias em círculo, mais pedidos com "+", dois banners, diferenciais, história e chamada final.

const NAV = ["Início", "Cardápio", "Sobre", "Contato"];
export const ESCURO_COMIDA = "#140e0b";

/** Tema de serifa (padaria, pizzaria, restaurante) continua serifa; o resto usa a condensada grossa. */
export const displayComida = (fonte: string) => (/Fraunces|Cormorant/.test(fonte) ? `"Fraunces", Georgia, serif` : `"Anton", sans-serif`);

/** Matiz entre vermelho e amarelo-alaranjado (pizza, padaria, restaurante). */
function quente(cor: string) {
  const m = /^#([0-9a-f]{6})/i.exec(cor);
  if (!m) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  if (max - min < 0.15) return false;
  const h = max === r ? (60 * ((g - b) / (max - min)) + 360) % 360 : max === g ? 60 * ((b - r) / (max - min)) + 120 : 60 * ((r - g) / (max - min)) + 240;
  return h < 50 || h > 340;
}

export function ModeloComida({ lead, t, capa, onCapaErro, ramoNome, cidade, demo, pilulas = false }: PropsModelo & { pilulas?: boolean }) {
  const escuro = ESCURO_COMIDA;
  // Vermelho, laranja e marrom viram dourado na parte escura (o vermelho clareado fica rosa e some na foto).
  const acento = t.noCapa ?? (quente(t.destaque) ? "#f2c14e" : realce(t.destaque, 0.3));
  const naCor = tintaSobre(acento);
  const serifa = /Fraunces/.test(displayComida(t.fonte));
  const display: CSSProperties = {
    fontFamily: displayComida(t.fonte),
    textTransform: serifa ? undefined : "uppercase",
    fontWeight: serifa ? 600 : 400,
    letterSpacing: serifa ? "-0.01em" : "0.005em",
  };
  const escrita: CSSProperties = { fontFamily: `"Kaushan Script", cursive`, fontWeight: 400 };
  const claro = t.fundo;
  const tinta = t.tinta;
  const suave = t.suave;
  const destaque = t.destaque;
  const noDestaque = t.noDestaque;
  const zap = demo(`este botão abre a conversa com a ${lead.nome} no WhatsApp, com o pedido escrito.`);
  const cardapio = demo("este botão abre o cardápio completo, com as fotos e os preços de vocês.");
  const cartoes = cartoesDe(t);
  const [d1, d2] = t.destaques ?? [[t.servicos[0][0], t.servicos[0][1]], [t.servicos[1][0], t.servicos[1][1]]];

  const marca = (cor: string, fundo: string) => (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-bold" style={{ background: acento, color: naCor, ...display, textTransform: "uppercase" }}>
        {iniciais(lead.nome)}
      </span>
      <span className="min-w-0 truncate text-[17px] leading-tight" style={{ ...display, color: cor, background: fundo }}>{lead.nome}</span>
    </span>
  );

  return (
    <>
      <p className="px-4 py-2 text-center text-[10.5px] font-bold uppercase tracking-[0.22em] @5xl:py-2.5 @5xl:text-[12px]" style={{ background: acento, color: naCor }}>
        Peça pelo WhatsApp · {cidade}
      </p>

      {/* Capa */}
      <section className="relative overflow-hidden" style={{ background: escuro, color: "#ffffff" }}>
        <img src={capa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={720} height={900} className="absolute inset-0 h-full w-full object-cover @5xl:left-auto @5xl:w-[60%]" style={{ objectPosition: "center 65%" }} />
        <div aria-hidden="true" className="absolute inset-0 @5xl:hidden" style={{ background: `linear-gradient(180deg, ${escuro}e6 0%, ${escuro}99 30%, ${escuro}33 55%, ${escuro}f2 100%)` }} />
        {/* Computador: texto no escuro à esquerda, o prato grande à direita (como o Burger Bros) */}
        <div aria-hidden="true" className="absolute inset-0 hidden @5xl:block" style={{ background: `linear-gradient(90deg, ${escuro} 40%, ${escuro}cc 50%, ${escuro}00 72%), linear-gradient(180deg, ${escuro}99 0%, ${escuro}00 22%, ${escuro}00 78%, ${escuro}cc 100%)` }} />
        <div className="relative flex min-h-[680px] flex-col px-5 pb-8 pt-4 @5xl:mx-auto @5xl:min-h-[720px] @5xl:max-w-[1280px] @5xl:px-16 @5xl:pb-12 @5xl:pt-7">
          <header className="flex items-center justify-between gap-3">
            {marca("#ffffff", "transparent")}
            <nav aria-label="Menu do site" className="hidden items-center gap-9 text-[13px] font-semibold uppercase tracking-[0.16em] @5xl:flex">
              {NAV.map((n, i) => (
                <span key={n} className="pb-1" style={i === 0 ? { color: acento, boxShadow: `inset 0 -2px 0 ${acento}` } : { color: "#ffffffd9" }}>{n}</span>
              ))}
            </nav>
            <span className="flex shrink-0 items-center gap-3.5 opacity-90 @5xl:hidden">
              <ShoppingBag aria-hidden="true" className="size-5" strokeWidth={1.6} />
              <Menu aria-hidden="true" className="size-5" strokeWidth={1.6} />
            </span>
            <Botao onClick={zap} fundo={acento} cor={naCor} className="hidden @5xl:inline-flex">Pedir agora</Botao>
          </header>
          {/* Lanchonete: categorias em pílula logo abaixo da marca (como no site do X Cocó) */}
          {pilulas && (
            <ul className="-mx-5 mt-4 flex gap-2 overflow-hidden px-5">
              {cartoes.map((c, i) => (
                <li key={c.nome} className="shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[12.5px] font-bold" style={i === 0 ? { background: acento, color: naCor } : { background: "#ffffff1f", color: "#ffffff" }}>
                  {c.nome}
                </li>
              ))}
            </ul>
          )}
          <p className={`${pilulas ? "mt-9" : "mt-12"} text-[11px] font-bold uppercase tracking-[0.26em] @5xl:mt-20 @5xl:text-[13px]`} style={{ color: acento }}>{ramoNome} em {cidade}</p>
          <h1 className={`mt-3 leading-[0.92] [overflow-wrap:anywhere] @5xl:max-w-[640px] ${serifa ? "text-[50px] @5xl:text-[84px]" : "text-[58px] @5xl:text-[104px]"}`} style={display}>
            <span className="block">{t.titulo[0].replace(/,$/, "")}</span>
            <span className="block" style={{ color: acento }}>{t.titulo[1]}</span>
          </h1>
          <p aria-hidden="true" className="mt-4 rotate-[-6deg] self-start text-[30px] leading-none @5xl:absolute @5xl:left-[59%] @5xl:top-[20%] @5xl:mt-0 @5xl:text-[46px]" style={{ ...escrita, color: "#ffffff" }}>{t.roteiro}</p>
          <p className="mt-auto max-w-[32ch] pt-10 text-[15px] leading-relaxed @5xl:mt-6 @5xl:pt-0 @5xl:text-[18px]" style={{ color: "#ffffffd9" }}>{t.chamada}</p>
          <div className="mt-6 flex flex-wrap gap-2.5 @5xl:mt-8 @5xl:gap-4">
            <Botao onClick={zap} fundo={acento} cor={naCor}>{t.botao}</Botao>
            {/card[aá]pio/i.test(t.botao) ? (
              <Botao onClick={demo("este botão mostra a rota no Google Maps.")} cor="#ffffff" contorno seta={false}>Como chegar</Botao>
            ) : (
              <Botao onClick={cardapio} cor="#ffffff" contorno seta={false}>Ver cardápio</Botao>
            )}
          </div>
          {/* Computador: os fatos da casa numa fileira, embaixo da capa */}
          <ul className="mt-auto hidden gap-12 pt-12 @5xl:flex">
            {fatosBasicos(lead, cidade, [Flame, "Feito na hora", "Do jeito da casa"]).map(([Icone, titulo, texto]) => (
              <li key={titulo} className="flex items-center gap-3">
                <Icone aria-hidden="true" className="size-7 shrink-0" strokeWidth={1.4} style={{ color: acento }} />
                <span>
                  <span className="block text-[13px] font-bold uppercase tracking-[0.12em]">{titulo}</span>
                  <span className="block text-[13px]" style={{ color: "#ffffffa6" }}>{texto}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Categorias em círculo */}
      <section className="px-4 pb-4 pt-10 @5xl:px-16 @5xl:pb-6 @5xl:pt-20" style={{ background: claro, color: tinta }}>
        <div className="@5xl:mx-auto @5xl:max-w-[1152px]">
        <h2 className="px-1 text-[28px] leading-[1] @5xl:text-center @5xl:text-[48px]" style={display}>Escolha por categoria</h2>
        <ul className="mt-6 grid grid-cols-4 gap-2.5 @5xl:mx-auto @5xl:mt-10 @5xl:max-w-[880px] @5xl:gap-10">
          {cartoes.map((c) => {
            const Icone = c.icone;
            return (
              <li key={c.nome} className="flex flex-col items-center gap-2 text-center">
                <span className="grid size-[70px] place-items-center rounded-full @5xl:size-[128px]" style={{ background: t.mancha, color: destaque, boxShadow: `inset 0 0 0 1.5px color-mix(in srgb, ${destaque} 35%, transparent)` }}>
                  <Icone aria-hidden="true" className="size-7 @5xl:size-12" strokeWidth={1.6} />
                </span>
                <span className="text-[12px] font-bold leading-tight @5xl:text-[16px]">{c.nome}</span>
              </li>
            );
          })}
        </ul>
        </div>
      </section>

      {/* Mais pedidos */}
      <section className="px-4 pb-12 pt-8 @5xl:px-16 @5xl:pb-20 @5xl:pt-16" style={{ background: claro, color: tinta }}>
        <div className="@5xl:mx-auto @5xl:max-w-[1152px]">
        <div className="flex items-end justify-between gap-3 px-1">
          <h2 className="text-[28px] leading-[1] @5xl:text-[48px]" style={display}>Os mais pedidos</h2>
          <button type="button" onClick={cardapio} className="shrink-0 text-[12px] font-bold underline underline-offset-4 @5xl:text-[15px]" style={{ color: destaque }}>Cardápio completo</button>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-3 @5xl:mt-8 @5xl:grid-cols-4 @5xl:gap-6">
          {cartoes.map((c) => (
            <li key={c.nome} className="flex flex-col overflow-hidden rounded-[10px]" style={{ background: t.cartao, boxShadow: "0 1px 0 rgba(0,0,0,.06), 0 14px 30px -22px rgba(0,0,0,.45)" }}>
              <img src={c.foto} alt="" width={480} height={480} onError={someCartao} className="aspect-square w-full object-cover" />
              <span className="flex flex-1 flex-col px-3 pb-3 pt-2.5">
                <span className="text-[15px] font-bold leading-tight @5xl:text-[19px]">{c.nome}</span>
                <span className="mt-1 flex-1 text-[12px] leading-snug @5xl:text-[14.5px]" style={{ color: suave }}>{c.linha}</span>
                <span className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold" style={{ color: suave }}>Consulte</span>
                  <button type="button" onClick={zap} aria-label={`Pedir ${c.nome}`} className="grid size-9 place-items-center rounded-[6px]" style={{ background: destaque, color: noDestaque }}>
                    <Plus aria-hidden="true" className="size-5" strokeWidth={2.4} />
                  </button>
                </span>
              </span>
            </li>
          ))}
        </ul>
        </div>
      </section>

      {/* Dois banners */}
      <section className="grid gap-3 px-4 pb-12 @5xl:mx-auto @5xl:max-w-[1280px] @5xl:grid-cols-2 @5xl:gap-6 @5xl:px-16 @5xl:pb-20" style={{ background: claro }}>
        <div className="relative flex min-h-[200px] overflow-hidden rounded-[12px] @5xl:min-h-[320px]" style={{ background: escuro, color: "#ffffff" }}>
          <img src={fotoDe(t, 2)} alt="" width={720} height={540} className="absolute inset-y-0 right-0 h-full w-[58%] object-cover" />
          <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${escuro} 40%, ${escuro}00 75%)` }} />
          <div className="relative flex w-[62%] flex-col justify-center px-5 py-6">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.22em]" style={{ color: acento }}>Destaque da casa</p>
            <p className="mt-2 text-[30px] leading-[0.95] @5xl:text-[50px]" style={display}>{d1[0]}</p>
            <p className="mt-2 text-[13px] leading-snug @5xl:text-[15.5px]" style={{ color: "#ffffffbf" }}>{d1[1]}</p>
            <button type="button" onClick={zap} className="mt-4 self-start text-[12px] font-bold uppercase tracking-[0.14em] underline underline-offset-4" style={{ color: acento }}>Pedir agora</button>
          </div>
        </div>
        <div className="relative flex min-h-[200px] overflow-hidden rounded-[12px] @5xl:min-h-[320px]" style={{ background: destaque, color: noDestaque }}>
          <div className="relative flex w-[58%] flex-col justify-center py-6 pl-5">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.22em] opacity-85">Também tem</p>
            <p className="mt-2 text-[30px] leading-[0.95] @5xl:text-[50px]" style={display}>{d2[0]}</p>
            <p className="mt-2 text-[13px] leading-snug opacity-85 @5xl:text-[15.5px]">{d2[1]}</p>
            <button type="button" onClick={zap} className="mt-4 self-start rounded-[3px] px-4 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.14em]" style={{ background: noDestaque, color: destaque }}>Quero</button>
          </div>
          <span className="absolute -right-6 top-1/2 block size-[180px] -translate-y-1/2 overflow-hidden rounded-full @5xl:right-6 @5xl:size-[250px]" style={{ boxShadow: `0 0 0 6px color-mix(in srgb, ${noDestaque} 30%, transparent)` }}>
            <img src={fotoDe(t, 4)} alt="" width={480} height={480} className="size-full object-cover" />
          </span>
        </div>
      </section>

      {/* Diferenciais */}
      <section className="border-y" style={{ background: claro, borderColor: `color-mix(in srgb, ${tinta} 12%, transparent)` }}>
        <Diferenciais
          itens={fatosBasicos(lead, cidade, [Flame, "Feito na hora", "Do jeito da casa"])}
          corIcone={destaque}
          corTexto={tinta}
          corSuave={suave}
          linha={`color-mix(in srgb, ${tinta} 12%, transparent)`}
        />
      </section>

      {/* Nossa história */}
      <section className="px-5 pb-14 pt-12 @5xl:mx-auto @5xl:grid @5xl:max-w-[1280px] @5xl:grid-cols-2 @5xl:items-center @5xl:gap-20 @5xl:px-16 @5xl:pb-24 @5xl:pt-16" style={{ background: claro, color: tinta }}>
        <div className="relative mr-6">
          <span aria-hidden="true" className="absolute -bottom-3 -right-3 left-6 top-6 rounded-[12px]" style={{ background: destaque }} />
          <img src={capa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={720} height={720} className="relative aspect-[4/3.3] w-full rounded-[12px] object-cover" />
        </div>
        <div>
        <p className="mt-10 text-[11px] font-bold uppercase tracking-[0.24em] @5xl:mt-0 @5xl:text-[13px]" style={{ color: destaque }}>Nossa história</p>
        <h2 className="mt-2 text-[34px] leading-[0.98] @5xl:text-[60px]" style={display}>{t.sobre[0]} {t.sobre[1]}</h2>
        <p className="mt-3 max-w-[36ch] text-[14.5px] leading-relaxed @5xl:mt-5 @5xl:text-[17px]" style={{ color: suave }}>
          Aqui entra a história da {lead.nome}: quem começou, como tudo começou e o que faz a casa ser diferente, com fotos de vocês.
        </p>
        <Botao onClick={zap} fundo={destaque} cor={noDestaque} className="mt-8 hidden @5xl:inline-flex">{t.botao}</Botao>
        </div>
      </section>

      {/* Chamada final */}
      <section className="relative overflow-hidden px-6 py-12 text-center @5xl:py-24" style={{ background: escuro, color: "#ffffff" }}>
        <img src={fotoDe(t, 3)} alt="" width={480} height={480} className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="relative">
          <p className="text-[42px] leading-[1.05] @5xl:text-[72px]" style={{ ...escrita, color: acento }}>{t.cta[0]}</p>
          <p className="mx-auto mt-2 max-w-[30ch] text-[14.5px] leading-relaxed @5xl:mt-4 @5xl:text-[18px]" style={{ color: "#ffffffcc" }}>{t.cta[1]}</p>
          <Botao onClick={zap} fundo={acento} cor={naCor} className="mt-6">{t.botao}</Botao>
        </div>
      </section>

      <Rodape
        lead={lead}
        cidade={cidade}
        fundo="#0b0807"
        cor="#ffffff"
        suave="#ffffffa6"
        acento={acento}
        nav={NAV}
        linha="#ffffff1f"
        marca={marca("#ffffff", "transparent")}
      />
    </>
  );
}
