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
        <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${ESCURO}d9 0%, ${ESCURO}40 24%, ${ESCURO}99 48%, ${ESCURO}f0 72%, ${ESCURO} 100%)` }} />
        <div className="relative flex min-h-[690px] flex-col px-5 pb-7 pt-4">
          <header className="flex items-center justify-between gap-3">
            {marca}
            <button type="button" onClick={orcamento} className="shrink-0 rounded-[3px] px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em]" style={{ background: cor, color: naCor }}>Orçamento</button>
          </header>
          <p className={`${olho} mt-auto`} style={{ color: "#ffffffd9" }}>{ramoNome} em {cidade}</p>
          <h1 className="mt-3 text-[48px] leading-[0.98] [overflow-wrap:anywhere]" style={titulo}>
            {t.titulo[0]} <span style={{ color: cor }}>{t.titulo[1]}</span>
          </h1>
          <p className="mt-4 max-w-[32ch] text-[15px] leading-relaxed" style={{ color: "#ffffffcc" }}>{t.chamada}</p>
          <Botao onClick={orcamento} fundo={cor} cor={naCor} className="mt-6 self-start">{t.botao}</Botao>
          {/* É uma sequência de verdade: do contato ao serviço pronto */}
          <ol className="mt-9 grid grid-cols-3 border-t pt-3 text-[11px] font-semibold" style={{ borderColor: "#ffffff40" }}>
            {ETAPAS.map((e, i) => (
              <li key={e} className="relative pr-2 pt-2" style={{ color: i === 0 ? cor : "#ffffffb3" }}>
                <span aria-hidden="true" className="absolute -top-[17px] left-0 size-2.5 rounded-full" style={{ background: i === 0 ? cor : "#ffffff80" }} />
                {e}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Serviços com foto */}
      <section className="px-4 pb-12 pt-12" style={{ background: CLARO, color: TINTA }}>
        <h2 className="px-1 text-[36px] leading-[1]" style={titulo}>O que a gente faz</h2>
        <ul className="mt-6 grid gap-3">
          {cartoes.map((c) => {
            const Icone = c.icone;
            return (
              <li key={c.nome} className="grid grid-cols-[112px_1fr] overflow-hidden rounded-[6px]" style={{ background: "#ffffff" }}>
                <img src={c.foto} alt="" width={480} height={480} onError={someCartao} className="h-full min-h-[112px] w-full object-cover" />
                <span className="flex flex-col justify-center px-4 py-3.5">
                  <span className="flex items-center gap-2">
                    <Icone aria-hidden="true" className="size-4 shrink-0" strokeWidth={2} style={{ color: luz(t.destaque) > 0.4 ? TINTA : t.destaque }} />
                    <span className="text-[17px] leading-tight" style={titulo}>{c.nome}</span>
                  </span>
                  <span className="mt-1 text-[13px] leading-snug" style={{ color: "#16181ca6" }}>{c.linha}</span>
                  <button type="button" onClick={orcamento} className="mt-2.5 inline-flex items-center gap-1.5 self-start text-[11.5px] font-bold uppercase tracking-[0.12em]">
                    Pedir orçamento <ArrowRight aria-hidden="true" className="size-3.5" />
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Trabalhos */}
      <section className="px-4 pb-12 pt-12">
        <h2 className="px-1 text-[36px] leading-[1]" style={titulo}>Trabalhos</h2>
        <p className="mt-2 px-1 text-[13.5px]" style={{ color: "#ffffff99" }}>Aqui entram as fotos dos trabalhos de vocês, antes e depois.</p>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <img src={fotoDe(t, 2)} alt="" width={720} height={540} className="col-span-2 aspect-[16/10] w-full rounded-[6px] object-cover" />
          <img src={fotoDe(t, 3)} alt="" width={480} height={480} className="aspect-square w-full rounded-[6px] object-cover" />
          <img src={fotoDe(t, 4)} alt="" width={480} height={480} className="aspect-square w-full rounded-[6px] object-cover" />
        </div>
      </section>

      <section className="mx-4 rounded-[6px]" style={{ background: CARTAO }}>
        <Diferenciais
          itens={fatosBasicos(lead, cidade, [BadgeCheck, "Orçamento", "Mande uma foto do serviço"])}
          corIcone={cor}
          corTexto="#ffffff"
          corSuave="#ffffffa6"
          linha="#ffffff14"
        />
      </section>

      {/* Sobre */}
      <section className="px-5 pb-12 pt-14">
        <p className={olho} style={{ color: cor }}>Sobre a {lead.nome}</p>
        <h2 className="mt-3 text-[34px] leading-[1.02]" style={titulo}>{t.sobre[0]} {t.sobre[1]}</h2>
        <p className="mt-3 max-w-[36ch] text-[14.5px] leading-relaxed" style={{ color: "#ffffffb3" }}>
          Aqui entra a história de vocês: quem faz o serviço, desde quando e onde atendem.
        </p>
      </section>

      {/* Chamada final */}
      <section className="mx-4 mb-12 rounded-[6px] px-6 py-9" style={{ background: cor, color: naCor }}>
        <p className="text-[34px] leading-[1.02]" style={titulo}>{t.cta[0]}</p>
        <p className="mt-2 max-w-[30ch] text-[14.5px] leading-relaxed opacity-85">{t.cta[1]}</p>
        <button type="button" onClick={orcamento} className="mt-6 inline-flex min-h-[48px] items-center gap-2.5 rounded-[3px] px-5 text-[12.5px] font-bold uppercase tracking-[0.12em]" style={{ background: ESCURO, color: "#ffffff" }}>
          <MessageCircle aria-hidden="true" className="size-4" /> Chamar no WhatsApp
        </button>
      </section>

      <Rodape lead={lead} cidade={cidade} fundo="#0b0c0f" cor="#ffffff" suave="#ffffffa6" acento={cor} nav={NAV} linha="#ffffff1f" marca={marca} />
    </div>
  );
}
