import type { CSSProperties } from "react";
import { ArrowRight, BadgeCheck, MessageCircle } from "lucide-react";
import { Botao, Diferenciais, Rodape, cartoesDe, fatosBasicos, fotoDe, iniciais, luz, realce, someCartao, tintaSobre, type PropsModelo } from "./partes";

// Oficina, construção, serviços, lava-jato, gráfica. Base: o site da construtora do Brenno
// (título grande em caixa baixa, etapas na capa) com o escuro e a cor forte dos prints de academia.
// Serviços com foto, galeria de trabalhos (o cliente troca pelas fotos dele) e pedido de orçamento.

const ESCURO = "#121418";
const CARTAO = "#1b1e24";
const CLARO = "#efede9";
const TINTA = "#16181c";
const NAV = ["Início", "Serviços", "Trabalhos", "Contato"];
const ETAPAS = ["Chame no WhatsApp", "Orçamento", "Serviço feito"];

export function ModeloServico({ lead, t, capa, onCapaErro, ramoNome, cidade, demo }: PropsModelo) {
  const cor = luz(t.destaque) >= 0.2 ? t.destaque : realce(t.destaque, 0.26);
  const naCor = tintaSobre(cor);
  const titulo: CSSProperties = { fontFamily: `"Bricolage Grotesque", sans-serif`, fontWeight: 700, letterSpacing: "-0.025em" };
  const olho = "text-[10.5px] font-bold uppercase tracking-[0.24em]";
  const orcamento = demo(`este botão abre a conversa com a ${lead.nome} no WhatsApp pra pedir orçamento.`);
  const cartoes = cartoesDe(t);

  const marca = (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="grid size-10 shrink-0 place-items-center rounded-[6px] text-[14px]" style={{ ...titulo, background: cor, color: naCor }}>{iniciais(lead.nome)}</span>
      <span className="min-w-0 truncate text-[17px] leading-none" style={titulo}>{lead.nome}</span>
    </span>
  );

  return (
    <div style={{ background: ESCURO, color: "#ffffff" }}>
      {/* Capa com as etapas embaixo */}
      <section className="relative overflow-hidden">
        <img src={capa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={720} height={900} className="absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0 @5xl:hidden" style={{ background: `linear-gradient(180deg, ${ESCURO}d9 0%, ${ESCURO}40 24%, ${ESCURO}99 48%, ${ESCURO}f0 72%, ${ESCURO} 100%)` }} />
        <div aria-hidden="true" className="absolute inset-0 hidden @5xl:block" style={{ background: `linear-gradient(90deg, ${ESCURO}f5 0%, ${ESCURO}cc 34%, ${ESCURO}1a 68%), linear-gradient(180deg, ${ESCURO}cc 0%, ${ESCURO}00 20%, ${ESCURO}00 78%, ${ESCURO} 100%)` }} />
        <div className="relative flex min-h-[690px] flex-col px-5 pb-7 pt-4 @5xl:mx-auto @5xl:min-h-[820px] @5xl:max-w-[1280px] @5xl:px-16 @5xl:pb-16 @5xl:pt-8">
          <header className="flex items-center justify-between gap-3 @5xl:gap-10">
            {marca}
            <nav aria-label="Menu" className="ml-auto hidden items-center gap-9 text-[14.5px] font-semibold @5xl:flex" style={{ color: "#ffffffcc" }}>
              {NAV.map((x) => <span key={x}>{x}</span>)}
            </nav>
            <button type="button" onClick={orcamento} className="shrink-0 rounded-[3px] px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] @5xl:px-6 @5xl:py-3.5 @5xl:text-[12.5px]" style={{ background: cor, color: naCor }}>Orçamento</button>
          </header>
          <p className={`${olho} mt-auto @5xl:text-[12px]`} style={{ color: "#ffffffd9" }}>{ramoNome} em {cidade}</p>
          <h1 className="mt-3 text-[48px] leading-[0.98] [overflow-wrap:anywhere] @5xl:mt-5 @5xl:max-w-[760px] @5xl:text-[100px] @5xl:leading-[0.94]" style={titulo}>
            {t.titulo[0]} <span style={{ color: cor }}>{t.titulo[1]}</span>
          </h1>
          <p className="mt-4 max-w-[32ch] text-[15px] leading-relaxed @5xl:mt-6 @5xl:max-w-[44ch] @5xl:text-[18.5px]" style={{ color: "#ffffffcc" }}>{t.chamada}</p>
          <Botao onClick={orcamento} fundo={cor} cor={naCor} className="mt-6 self-start @5xl:mt-9">{t.botao}</Botao>
          {/* É uma sequência de verdade: do contato ao serviço pronto */}
          <ol className="mt-9 grid grid-cols-3 border-t pt-3 text-[11px] font-semibold @5xl:mt-16 @5xl:max-w-[760px] @5xl:pt-5 @5xl:text-[15px]" style={{ borderColor: "#ffffff40" }}>
            {ETAPAS.map((e, i) => (
              <li key={e} className="relative pr-2 pt-2" style={{ color: i === 0 ? cor : "#ffffffb3" }}>
                <span aria-hidden="true" className="absolute -top-[17px] left-0 size-2.5 rounded-full @5xl:-top-[26px] @5xl:size-3.5" style={{ background: i === 0 ? cor : "#ffffff80" }} />
                {e}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Serviços com foto */}
      <section className="px-4 pb-12 pt-12 @5xl:px-[max(4rem,calc((100%-1152px)/2))] @5xl:pb-24 @5xl:pt-24" style={{ background: CLARO, color: TINTA }}>
        <h2 className="px-1 text-[36px] leading-[1] @5xl:px-0 @5xl:text-[64px]" style={titulo}>O que a gente faz</h2>
        <ul className="mt-6 grid gap-3 @5xl:mt-12 @5xl:grid-cols-2 @5xl:gap-5">
          {cartoes.map((c) => {
            const Icone = c.icone;
            return (
              <li key={c.nome} className="grid grid-cols-[112px_1fr] overflow-hidden rounded-[6px] @5xl:grid-cols-[210px_1fr]" style={{ background: "#ffffff" }}>
                <img src={c.foto} alt="" width={480} height={480} onError={someCartao} className="h-full min-h-[112px] w-full object-cover @5xl:min-h-[210px]" />
                <span className="flex flex-col justify-center px-4 py-3.5 @5xl:px-8 @5xl:py-6">
                  <span className="flex items-center gap-2 @5xl:gap-3">
                    <Icone aria-hidden="true" className="size-4 shrink-0 @5xl:size-5" strokeWidth={2} style={{ color: luz(t.destaque) > 0.4 ? TINTA : t.destaque }} />
                    <span className="text-[17px] leading-tight @5xl:text-[24px]" style={titulo}>{c.nome}</span>
                  </span>
                  <span className="mt-1 text-[13px] leading-snug @5xl:mt-2 @5xl:text-[15px]" style={{ color: "#16181ca6" }}>{c.linha}</span>
                  <button type="button" onClick={orcamento} className="mt-2.5 inline-flex items-center gap-1.5 self-start text-[11.5px] font-bold uppercase tracking-[0.12em] @5xl:mt-5 @5xl:text-[12.5px]">
                    Pedir orçamento <ArrowRight aria-hidden="true" className="size-3.5" />
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Trabalhos */}
      <section className="px-4 pb-12 pt-12 @5xl:mx-auto @5xl:max-w-[1152px] @5xl:px-0 @5xl:pb-24 @5xl:pt-24">
        <h2 className="px-1 text-[36px] leading-[1] @5xl:px-0 @5xl:text-[64px]" style={titulo}>Trabalhos</h2>
        <p className="mt-2 px-1 text-[13.5px] @5xl:mt-4 @5xl:px-0 @5xl:text-[16px]" style={{ color: "#ffffff99" }}>Aqui entram as fotos dos trabalhos de vocês, antes e depois.</p>
        <div className="mt-6 grid grid-cols-2 gap-2 @5xl:mt-10 @5xl:grid-cols-4 @5xl:grid-rows-[270px_270px] @5xl:gap-3">
          <img src={fotoDe(t, 2)} alt="" width={720} height={540} className="col-span-2 aspect-[16/10] w-full rounded-[6px] object-cover @5xl:row-span-2 @5xl:aspect-auto @5xl:h-full" />
          <img src={fotoDe(t, 3)} alt="" width={480} height={480} className="aspect-square w-full rounded-[6px] object-cover @5xl:aspect-auto @5xl:h-full" />
          <img src={fotoDe(t, 4)} alt="" width={480} height={480} className="aspect-square w-full rounded-[6px] object-cover @5xl:aspect-auto @5xl:h-full" />
          <img src={fotoDe(t, 1)} alt="" width={720} height={900} className="hidden w-full rounded-[6px] object-cover @5xl:col-span-2 @5xl:block @5xl:h-full" />
        </div>
      </section>

      <section className="mx-4 rounded-[6px] @5xl:mx-auto @5xl:max-w-[1152px]" style={{ background: CARTAO }}>
        <Diferenciais
          itens={fatosBasicos(lead, cidade, [BadgeCheck, "Orçamento", "Mande uma foto do serviço"])}
          corIcone={cor}
          corTexto="#ffffff"
          corSuave="#ffffffa6"
          linha="#ffffff14"
        />
      </section>

      {/* Sobre */}
      <section className="px-5 pb-12 pt-14 @5xl:mx-auto @5xl:grid @5xl:max-w-[1152px] @5xl:grid-cols-2 @5xl:gap-x-20 @5xl:px-0 @5xl:pb-24 @5xl:pt-24">
        <p className={`${olho} @5xl:text-[12px]`} style={{ color: cor }}>Sobre a {lead.nome}</p>
        <h2 className="mt-3 text-[34px] leading-[1.02] @5xl:mt-5 @5xl:text-[60px]" style={titulo}>{t.sobre[0]} {t.sobre[1]}</h2>
        <p className="mt-3 max-w-[36ch] text-[14.5px] leading-relaxed @5xl:col-start-2 @5xl:row-span-2 @5xl:row-start-1 @5xl:mt-0 @5xl:self-end @5xl:text-[18px]" style={{ color: "#ffffffb3" }}>
          Aqui entra a história de vocês: quem faz o serviço, desde quando e onde atendem.
        </p>
      </section>

      {/* Chamada final */}
      <section className="mx-4 mb-12 rounded-[6px] px-6 py-9 @5xl:mx-auto @5xl:mb-24 @5xl:flex @5xl:max-w-[1152px] @5xl:items-center @5xl:justify-between @5xl:gap-12 @5xl:px-16 @5xl:py-16" style={{ background: cor, color: naCor }}>
        <div>
          <p className="text-[34px] leading-[1.02] @5xl:text-[60px]" style={titulo}>{t.cta[0]}</p>
          <p className="mt-2 max-w-[30ch] text-[14.5px] leading-relaxed opacity-85 @5xl:mt-4 @5xl:max-w-[44ch] @5xl:text-[17px]">{t.cta[1]}</p>
        </div>
        <button type="button" onClick={orcamento} className="mt-6 inline-flex min-h-[48px] items-center gap-2.5 rounded-[3px] px-5 text-[12.5px] font-bold uppercase tracking-[0.12em] @5xl:mt-0 @5xl:min-h-[60px] @5xl:shrink-0 @5xl:px-8 @5xl:text-[14px]" style={{ background: ESCURO, color: "#ffffff" }}>
          <MessageCircle aria-hidden="true" className="size-4" /> Chamar no WhatsApp
        </button>
      </section>

      <Rodape lead={lead} cidade={cidade} fundo="#0b0c0f" cor="#ffffff" suave="#ffffffa6" acento={cor} nav={NAV} linha="#ffffff1f" marca={marca} />
    </div>
  );
}
