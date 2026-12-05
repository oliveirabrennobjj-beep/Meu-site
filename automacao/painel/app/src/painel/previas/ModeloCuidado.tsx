import type { CSSProperties } from "react";
import { ArrowRight, CalendarCheck, Menu, MessageCircle, Star } from "lucide-react";
import { Botao, Rodape, cartoesDe, fotoDe, iniciais, notaDe, realce, someCartao, type PropsModelo } from "./partes";

// Saúde, dentista, fisioterapia, psicólogo, nutricionista, pet, escola e escritório. Claro e calmo,
// cantos suaves (aqui o arredondado é de propósito: atendimento, não loja), foto com a nota real do
// Google por cima, serviços com ícone, como funciona em 3 passos, quem atende e chamada final.

export type JeitoCuidado = "consulta" | "loja" | "escola" | "imovel";

// O que muda entre consultório, loja (farmácia, ração), escola e imobiliária: os passos, o selo e o "sobre".
const JEITOS: Record<JeitoCuidado, { pra: string; selo: string; passos: [string, string][]; sobre: string }> = {
  consulta: {
    pra: "pra marcar um horário",
    selo: "Hora marcada",
    passos: [["Chame no WhatsApp", "Conte o que precisa."], ["Escolha o dia", "Veja os horários livres."], ["Seja atendido", "Chegue na hora marcada."]],
    sobre: "quem atende, desde quando e o jeito de trabalhar",
  },
  loja: {
    pra: "pra fazer o pedido",
    selo: "Pedido pelo WhatsApp",
    passos: [["Chame no WhatsApp", "Diga o que procura."], ["A loja confirma", "Disponibilidade e valores."], ["Combine com a loja", "Pagamento e como receber."]],
    sobre: "a loja, quem atende e o que não pode faltar",
  },
  escola: {
    pra: "pra tirar dúvidas e marcar uma visita",
    selo: "Visita marcada",
    passos: [["Chame no WhatsApp", "Tire suas dúvidas."], ["Conheça a escola", "Marque uma visita."], ["Faça a matrícula", "Combine os detalhes com a escola."]],
    sobre: "a escola, quem ensina e o jeito de ensinar",
  },
  imovel: {
    pra: "pra ver os imóveis e marcar uma visita",
    selo: "Visita marcada",
    passos: [["Chame no WhatsApp", "Diga o que procura."], ["Receba as opções", "Os imóveis que combinam com você."], ["Marque a visita", "Conheça o imóvel de perto."]],
    sobre: "quem atende e a região onde vocês trabalham",
  },
};

export function ModeloCuidado({ lead, t, capa, onCapaErro, ramoNome, cidade, demo, jeito = "consulta" }: PropsModelo & { jeito?: JeitoCuidado }) {
  const j = JEITOS[jeito];
  const display: CSSProperties = { fontFamily: t.fonte, fontWeight: /Fraunces|Cormorant/.test(t.fonte) ? 600 : 700, letterSpacing: "-0.015em" };
  const olho = "text-[11px] font-bold uppercase tracking-[0.2em]";
  const agendar = demo(`este botão abre a conversa com a ${lead.nome} no WhatsApp ${j.pra}.`);
  const cartoes = cartoesDe(t);
  const n = notaDe(lead);
  const linha = `color-mix(in srgb, ${t.tinta} 12%, transparent)`;

  const marca = (cor: string) => (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="grid size-10 shrink-0 place-items-center rounded-[12px] text-[14px]" style={{ ...display, background: t.destaque, color: t.noDestaque }}>{iniciais(lead.nome)}</span>
      <span className="min-w-0 truncate text-[18px] leading-tight" style={{ ...display, color: cor }}>{lead.nome}</span>
    </span>
  );

  return (
    <div style={{ background: t.fundo, color: t.tinta }}>
      <p className="px-4 py-2.5 text-center text-[11px] font-semibold" style={{ background: t.tinta, color: t.fundo }}>
        Atendimento pelo WhatsApp em {cidade}
      </p>
      <header className="flex items-center justify-between gap-3 px-5 py-4 @5xl:mx-auto @5xl:max-w-[1280px] @5xl:gap-10 @5xl:px-16 @5xl:py-6">
        {marca(t.tinta)}
        <nav aria-label="Menu" className="ml-auto hidden items-center gap-9 text-[15px] font-semibold @5xl:flex" style={{ color: t.suave }}>
          {["Início", "Serviços", "Sobre", "Contato"].map((x) => <span key={x}>{x}</span>)}
        </nav>
        <Botao onClick={agendar} fundo={t.destaque} cor={t.noDestaque} className="hidden @5xl:inline-flex" style={{ borderRadius: 12 }}>{t.botao}</Botao>
        <Menu aria-hidden="true" className="size-6 shrink-0 @5xl:hidden" strokeWidth={1.6} />
      </header>

      {/* Capa: texto e foto com a nota real */}
      <section className="px-5 pb-12 pt-4 @5xl:mx-auto @5xl:grid @5xl:max-w-[1280px] @5xl:grid-cols-[1fr_1.05fr] @5xl:items-center @5xl:gap-20 @5xl:px-16 @5xl:pb-28 @5xl:pt-10">
        <div>
          <p className={`${olho} @5xl:text-[12.5px]`} style={{ color: t.destaque }}>{ramoNome} em {cidade}</p>
          <h1 className="mt-3 text-[44px] leading-[1.02] [overflow-wrap:anywhere] @5xl:mt-5 @5xl:text-[80px] @5xl:leading-[1]" style={display}>
            {t.titulo[0]} <span style={{ color: t.destaque }}>{t.titulo[1]}</span>
          </h1>
          <p className="mt-3 max-w-[32ch] text-[15px] leading-relaxed @5xl:mt-6 @5xl:max-w-[42ch] @5xl:text-[18.5px]" style={{ color: t.suave }}>{t.chamada}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4 @5xl:mt-10 @5xl:gap-7">
            <Botao onClick={agendar} fundo={t.destaque} cor={t.noDestaque} style={{ borderRadius: 12 }}>{t.botao}</Botao>
            <button type="button" onClick={demo("este botão leva pra lista de serviços.")} className="text-[13px] font-bold underline underline-offset-4 @5xl:text-[15px]">Ver serviços</button>
          </div>
        </div>
        <div className="relative mt-8 @5xl:mt-0">
          <img src={capa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={720} height={900} className="aspect-[4/4.3] w-full rounded-[24px] object-cover @5xl:aspect-[4/4.4] @5xl:rounded-[36px]" style={{ background: t.mancha }} />
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-bold shadow-[0_10px_24px_-12px_rgba(0,0,0,.5)]" style={{ background: "#ffffff", color: "#1c1c1c" }}>
            {jeito === "loja" ? <MessageCircle aria-hidden="true" className="size-4" style={{ color: t.destaque }} /> : <CalendarCheck aria-hidden="true" className="size-4" style={{ color: t.destaque }} />} {j.selo}
          </span>
          {/* Nota só quando é a real do Google */}
          {n.tem && (
          <span className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-[16px] px-4 py-3 shadow-[0_18px_36px_-18px_rgba(0,0,0,.45)] @5xl:-bottom-8 @5xl:-left-10 @5xl:px-6 @5xl:py-4" style={{ background: "#ffffff", color: "#1c1c1c" }}>
            <span className="grid size-10 place-items-center rounded-full" style={{ background: t.mancha }}>
              <Star aria-hidden="true" className="size-5" fill="#f5b301" stroke="none" />
            </span>
            <span>
              <span className="block text-[15px] font-bold leading-tight">{n.nota} no Google</span>
              {n.avaliacoes && <span className="block text-[12px]" style={{ color: "#1c1c1ca6" }}>{n.avaliacoes}</span>}
            </span>
          </span>
          )}
        </div>
      </section>

      {/* Serviços */}
      <section className="px-4 pb-12 pt-8 @5xl:mx-auto @5xl:grid @5xl:max-w-[1152px] @5xl:grid-cols-[0.8fr_1.2fr] @5xl:gap-20 @5xl:px-0 @5xl:pb-28 @5xl:pt-16">
        <div>
          <h2 className="px-1 text-[32px] leading-[1.05] @5xl:px-0 @5xl:text-[56px]" style={display}>Como a gente pode ajudar</h2>
          <p className="mt-5 hidden max-w-[34ch] text-[17px] leading-relaxed @5xl:block" style={{ color: t.suave }}>Escolha o que precisa e chame no WhatsApp: a resposta vem de quem atende.</p>
        </div>
        {/* Lista de consultório (uma folha só, linhas finas), no lugar de 4 cartões iguais */}
        <ul className="mt-6 overflow-hidden rounded-[20px] @5xl:mt-0 @5xl:rounded-[28px]" style={{ background: t.cartao, boxShadow: `inset 0 0 0 1px ${linha}` }}>
          {cartoes.map((c, i) => {
            const Icone = c.icone;
            return (
              <li key={c.nome} className="flex items-center gap-3.5 px-4 py-4 @5xl:gap-6 @5xl:px-8 @5xl:py-7" style={i ? { borderTop: `1px solid ${linha}` } : undefined}>
                <span className="grid size-11 shrink-0 place-items-center rounded-full @5xl:size-14" style={{ background: t.mancha, color: t.destaque }}>
                  <Icone aria-hidden="true" className="size-5 @5xl:size-6" strokeWidth={1.8} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[18px] leading-tight @5xl:text-[24px]" style={display}>{c.nome}</span>
                  <span className="mt-0.5 block text-[12.5px] leading-snug @5xl:mt-1 @5xl:text-[15px]" style={{ color: t.suave }}>{c.linha}</span>
                </span>
                <button type="button" onClick={agendar} aria-label={`Falar sobre ${c.nome}`} className="grid size-9 shrink-0 place-items-center rounded-full @5xl:size-12" style={{ boxShadow: `inset 0 0 0 1.5px ${t.destaque}`, color: t.destaque }}>
                  <ArrowRight aria-hidden="true" className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Como funciona: sequência de verdade */}
      <section className="mx-4 mb-12 rounded-[24px] px-5 py-8 @5xl:mx-auto @5xl:mb-28 @5xl:max-w-[1152px] @5xl:rounded-[36px] @5xl:px-16 @5xl:py-16" style={{ background: t.mancha }}>
        <h2 className="text-[30px] leading-[1.05] @5xl:text-[52px]" style={display}>Como funciona</h2>
        <ol className="mt-6 grid gap-5 @5xl:mt-10 @5xl:grid-cols-3 @5xl:gap-10">
          {j.passos.map(([a, b], i) => (
            <li key={a} className="grid grid-cols-[40px_1fr] items-start gap-3 @5xl:grid-cols-1 @5xl:gap-5">
              <span className="grid size-10 place-items-center rounded-full text-[15px] font-bold @5xl:size-14 @5xl:text-[20px]" style={{ background: t.destaque, color: t.noDestaque }}>{i + 1}</span>
              <span>
                <span className="block text-[15.5px] font-bold @5xl:text-[20px]">{a}</span>
                <span className="mt-0.5 block text-[13.5px] @5xl:mt-1.5 @5xl:text-[16px]" style={{ color: t.suave }}>{b}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* Quem atende */}
      <section className="px-5 pb-12 @5xl:mx-auto @5xl:grid @5xl:max-w-[1152px] @5xl:grid-cols-2 @5xl:items-center @5xl:gap-20 @5xl:px-0 @5xl:pb-28">
        <img src={fotoDe(t, 2)} alt="" width={720} height={540} onError={someCartao} className="aspect-[4/3] w-full rounded-[24px] object-cover @5xl:aspect-[4/3.6] @5xl:rounded-[36px]" />
        <div>
          <p className={`${olho} mt-8 @5xl:mt-0 @5xl:text-[12.5px]`} style={{ color: t.destaque }}>Sobre a {lead.nome}</p>
          <h2 className="mt-2 text-[32px] leading-[1.05] @5xl:mt-4 @5xl:text-[52px]" style={display}>{t.sobre[0]} {t.sobre[1]}</h2>
          <p className="mt-3 max-w-[36ch] text-[14.5px] leading-relaxed @5xl:mt-5 @5xl:text-[17px]" style={{ color: t.suave }}>
            Aqui entra a apresentação de vocês: {j.sobre}.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2.5 @5xl:mt-9 @5xl:gap-4">
            <img src={fotoDe(t, 3)} alt="" width={480} height={480} className="aspect-square w-full rounded-[18px] object-cover" />
            <img src={fotoDe(t, 4)} alt="" width={480} height={480} className="aspect-square w-full rounded-[18px] object-cover" />
          </div>
        </div>
      </section>

      {/* Chamada final */}
      <section className="mx-4 mb-12 rounded-[24px] px-6 py-9 text-center @5xl:mx-auto @5xl:mb-24 @5xl:max-w-[1152px] @5xl:rounded-[36px] @5xl:py-20" style={{ background: t.destaque, color: t.noDestaque }}>
        <p className="text-[32px] leading-[1.05] @5xl:text-[60px]" style={display}>{t.cta[0]}</p>
        <p className="mx-auto mt-2 max-w-[30ch] text-[14.5px] leading-relaxed opacity-85 @5xl:mt-4 @5xl:max-w-[44ch] @5xl:text-[18px]">{t.cta[1]}</p>
        <Botao onClick={agendar} fundo={t.noDestaque} cor={t.destaque} className="mt-6 @5xl:mt-10" style={{ borderRadius: 12 }}>{t.botao}</Botao>
      </section>

      <Rodape lead={lead} cidade={cidade} fundo={t.tinta} cor="#ffffff" suave="#ffffffa6" acento={realce(t.destaque, 0.3)} nav={["Início", "Serviços", "Sobre", "Contato"]} linha="#ffffff1f" marca={marca("#ffffff")} />
    </div>
  );
}
