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
      <header className="flex items-center justify-between gap-3 px-5 py-4">
        {marca(t.tinta)}
        <Menu aria-hidden="true" className="size-6 shrink-0" strokeWidth={1.6} />
      </header>

      {/* Capa: texto e foto com a nota real */}
      <section className="px-5 pb-12 pt-4">
        <p className={olho} style={{ color: t.destaque }}>{ramoNome} em {cidade}</p>
        <h1 className="mt-3 text-[44px] leading-[1.02] [overflow-wrap:anywhere]" style={display}>
          {t.titulo[0]} <span style={{ color: t.destaque }}>{t.titulo[1]}</span>
        </h1>
        <p className="mt-3 max-w-[32ch] text-[15px] leading-relaxed" style={{ color: t.suave }}>{t.chamada}</p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Botao onClick={agendar} fundo={t.destaque} cor={t.noDestaque} style={{ borderRadius: 12 }}>{t.botao}</Botao>
          <button type="button" onClick={demo("este botão leva pra lista de serviços.")} className="text-[13px] font-bold underline underline-offset-4">Ver serviços</button>
        </div>
        <div className="relative mt-8">
          <img src={capa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={720} height={900} className="aspect-[4/4.3] w-full rounded-[24px] object-cover" style={{ background: t.mancha }} />
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-bold shadow-[0_10px_24px_-12px_rgba(0,0,0,.5)]" style={{ background: "#ffffff", color: "#1c1c1c" }}>
            {jeito === "loja" ? <MessageCircle aria-hidden="true" className="size-4" style={{ color: t.destaque }} /> : <CalendarCheck aria-hidden="true" className="size-4" style={{ color: t.destaque }} />} {j.selo}
          </span>
          {/* Nota só quando é a real do Google */}
          {n.tem && (
          <span className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-[16px] px-4 py-3 shadow-[0_18px_36px_-18px_rgba(0,0,0,.45)]" style={{ background: "#ffffff", color: "#1c1c1c" }}>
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
      <section className="px-4 pb-12 pt-8">
        <h2 className="px-1 text-[32px] leading-[1.05]" style={display}>Como a gente pode ajudar</h2>
        {/* Lista de consultório (uma folha só, linhas finas), no lugar de 4 cartões iguais */}
        <ul className="mt-6 overflow-hidden rounded-[20px]" style={{ background: t.cartao, boxShadow: `inset 0 0 0 1px ${linha}` }}>
          {cartoes.map((c, i) => {
            const Icone = c.icone;
            return (
              <li key={c.nome} className="flex items-center gap-3.5 px-4 py-4" style={i ? { borderTop: `1px solid ${linha}` } : undefined}>
                <span className="grid size-11 shrink-0 place-items-center rounded-full" style={{ background: t.mancha, color: t.destaque }}>
                  <Icone aria-hidden="true" className="size-5" strokeWidth={1.8} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[18px] leading-tight" style={display}>{c.nome}</span>
                  <span className="mt-0.5 block text-[12.5px] leading-snug" style={{ color: t.suave }}>{c.linha}</span>
                </span>
                <button type="button" onClick={agendar} aria-label={`Falar sobre ${c.nome}`} className="grid size-9 shrink-0 place-items-center rounded-full" style={{ boxShadow: `inset 0 0 0 1.5px ${t.destaque}`, color: t.destaque }}>
                  <ArrowRight aria-hidden="true" className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Como funciona: sequência de verdade */}
      <section className="mx-4 mb-12 rounded-[24px] px-5 py-8" style={{ background: t.mancha }}>
        <h2 className="text-[30px] leading-[1.05]" style={display}>Como funciona</h2>
        <ol className="mt-6 grid gap-5">
          {j.passos.map(([a, b], i) => (
            <li key={a} className="grid grid-cols-[40px_1fr] items-start gap-3">
              <span className="grid size-10 place-items-center rounded-full text-[15px] font-bold" style={{ background: t.destaque, color: t.noDestaque }}>{i + 1}</span>
              <span>
                <span className="block text-[15.5px] font-bold">{a}</span>
                <span className="mt-0.5 block text-[13.5px]" style={{ color: t.suave }}>{b}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* Quem atende */}
      <section className="px-5 pb-12">
        <img src={fotoDe(t, 2)} alt="" width={720} height={540} onError={someCartao} className="aspect-[4/3] w-full rounded-[24px] object-cover" />
        <p className={`${olho} mt-8`} style={{ color: t.destaque }}>Sobre a {lead.nome}</p>
        <h2 className="mt-2 text-[32px] leading-[1.05]" style={display}>{t.sobre[0]} {t.sobre[1]}</h2>
        <p className="mt-3 max-w-[36ch] text-[14.5px] leading-relaxed" style={{ color: t.suave }}>
          Aqui entra a apresentação de vocês: {j.sobre}.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <img src={fotoDe(t, 3)} alt="" width={480} height={480} className="aspect-square w-full rounded-[18px] object-cover" />
          <img src={fotoDe(t, 4)} alt="" width={480} height={480} className="aspect-square w-full rounded-[18px] object-cover" />
        </div>
      </section>

      {/* Chamada final */}
      <section className="mx-4 mb-12 rounded-[24px] px-6 py-9 text-center" style={{ background: t.destaque, color: t.noDestaque }}>
        <p className="text-[32px] leading-[1.05]" style={display}>{t.cta[0]}</p>
        <p className="mx-auto mt-2 max-w-[30ch] text-[14.5px] leading-relaxed opacity-85">{t.cta[1]}</p>
        <Botao onClick={agendar} fundo={t.noDestaque} cor={t.destaque} className="mt-6" style={{ borderRadius: 12 }}>{t.botao}</Botao>
      </section>

      <Rodape lead={lead} cidade={cidade} fundo={t.tinta} cor="#ffffff" suave="#ffffffa6" acento={realce(t.destaque, 0.3)} nav={["Início", "Serviços", "Sobre", "Contato"]} linha="#ffffff1f" marca={marca("#ffffff")} />
    </div>
  );
}
