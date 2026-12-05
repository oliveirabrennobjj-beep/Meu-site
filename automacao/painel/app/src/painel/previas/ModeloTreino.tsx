import type { CSSProperties } from "react";
import { ArrowRight, Check, Menu, MessageCircle, Zap } from "lucide-react";
import { Botao, Diferenciais, Rodape, cartoesDe, fatosBasicos, iniciais, luz, realce, someCartao, tintaSobre, type PropsModelo } from "./partes";

// Academia, crossfit, luta, dança e natação. Referências: FitZone e Warrior (Pinterest).
// Escuro com uma cor forte do tema, título condensado enorme, botão reto, faixa de diferenciais,
// modalidades com foto e ícone, bloco "sobre" com foto e uma chamada final na cor do tema.

const FUNDO = "#0d0e11";
const CARTAO = "#16181d";
const NAV = ["Início", "Modalidades", "Sobre", "Contato"];

export function ModeloTreino({ lead, t, capa, onCapaErro, ramoNome, cidade, demo, faixa = false }: PropsModelo & { faixa?: boolean }) {
  const cor = t.destaque;
  const naCor = tintaSobre(cor);
  const corTexto = luz(cor) >= 0.2 ? cor : realce(cor, 0.24);
  const anton: CSSProperties = { fontFamily: `"Anton", sans-serif`, fontWeight: 400, textTransform: "uppercase", letterSpacing: "0.01em" };
  const olho = "text-[11px] font-bold uppercase tracking-[0.24em]";
  const zap = demo(`este botão abre a conversa com a ${lead.nome} no WhatsApp pra marcar a primeira aula.`);
  const cartoes = cartoesDe(t);

  const marca = (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="grid size-10 shrink-0 place-items-center rounded-[4px] text-[15px]" style={{ ...anton, background: cor, color: naCor }}>{iniciais(lead.nome)}</span>
      <span className="min-w-0 truncate text-[18px] leading-none" style={anton}>{lead.nome}</span>
    </span>
  );

  return (
    <div style={{ background: FUNDO, color: "#ffffff" }}>
      {/* Capa */}
      <section className="relative overflow-hidden">
        <img src={capa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={720} height={900} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "center 35%" }} />
        <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${FUNDO}d9 0%, ${FUNDO}40 22%, ${FUNDO}b3 46%, ${FUNDO}eb 68%, ${FUNDO} 100%)` }} />
        <div className="relative flex min-h-[700px] flex-col px-5 pb-8 pt-4">
          <header className="flex items-center justify-between gap-3">
            {marca}
            <span className="flex shrink-0 items-center gap-3">
              <button type="button" onClick={zap} aria-label="WhatsApp" className="grid size-10 place-items-center rounded-[4px]" style={{ background: cor, color: naCor }}>
                <MessageCircle aria-hidden="true" className="size-5" />
              </button>
              <Menu aria-hidden="true" className="size-6" strokeWidth={1.6} />
            </span>
          </header>
          <p className={`${olho} mt-auto flex items-center gap-3`} style={{ color: "#ffffffe0" }}>
            <span aria-hidden="true" className="h-[2px] w-8" style={{ background: cor }} /> {ramoNome} em {cidade}
          </p>
          <h1 className="mt-3 text-[66px] leading-[0.9] [overflow-wrap:anywhere]" style={anton}>
            <span className="block">{t.titulo[0].replace(/,$/, "")}</span>
            <span className="block" style={{ color: corTexto }}>{t.titulo[1]}</span>
          </h1>
          {/* Luta: a faixa preta com a ponta vermelha, como no site do BR Team */}
          {faixa && (
            <span aria-hidden="true" className="relative mt-5 block h-[18px] w-full" style={{ background: "#0a0a0a", boxShadow: "inset 0 1px 0 #ffffff1a, inset 0 -1px 0 #ffffff1a" }}>
              <span className="absolute inset-y-0 right-[8%] flex w-[22%] items-center justify-end gap-[5px] pr-[10%]" style={{ background: "#c81e1e" }}>
                <span className="h-full w-[5px] bg-white" /><span className="h-full w-[5px] bg-white" />
              </span>
            </span>
          )}
          <p className="mt-4 max-w-[32ch] text-[15px] leading-relaxed" style={{ color: "#ffffffd0" }}>{t.chamada}</p>
          <div className="mt-6 grid gap-2.5">
            <Botao onClick={zap} fundo={cor} cor={naCor} className="w-full justify-between">{t.botao}</Botao>
            <Botao onClick={demo("este botão leva pra lista de modalidades e horários de vocês.")} cor="#ffffff" contorno seta={false} className="w-full">Ver modalidades</Botao>
          </div>
        </div>
      </section>

      {/* Diferenciais */}
      <section className="mx-4 rounded-[4px]" style={{ background: CARTAO }}>
        <Diferenciais
          itens={fatosBasicos(lead, cidade, [Zap, "Primeira aula", "Venha conhecer o espaço"])}
          corIcone={corTexto}
          corTexto="#ffffff"
          corSuave="#ffffffa6"
          linha="#ffffff14"
        />
      </section>

      {/* Modalidades */}
      <section className="px-4 pb-14 pt-14">
        <p className={olho} style={{ color: corTexto }}>O que tem aqui</p>
        <h2 className="mt-2 text-[44px] leading-[0.95]" style={anton}>Modalidades</h2>
        <ul className="mt-7 grid grid-cols-2 gap-3">
          {cartoes.map((c) => {
            const Icone = c.icone;
            return (
              <li key={c.nome} className="relative overflow-hidden rounded-[4px]" style={{ background: CARTAO }}>
                <img src={c.foto} alt="" width={480} height={480} onError={someCartao} className="aspect-[3/4] w-full object-cover" />
                <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${FUNDO}00 30%, ${FUNDO}f2 92%)` }} />
                <span className="absolute left-3 top-3 grid size-10 place-items-center rounded-[4px]" style={{ background: cor, color: naCor }}>
                  <Icone aria-hidden="true" className="size-5" strokeWidth={2} />
                </span>
                <span className="absolute inset-x-0 bottom-0 px-3 pb-3.5">
                  <span className="block text-[21px] leading-[0.98]" style={anton}>{c.nome}</span>
                  <span className="mt-1 block text-[12px] leading-snug" style={{ color: "#ffffffb3" }}>{c.linha}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Sobre */}
      <section className="px-5 pb-14">
        <div className="relative mr-5">
          <span aria-hidden="true" className="absolute -bottom-3 -right-3 left-8 top-8 rounded-[4px]" style={{ background: cor }} />
          <img src={capa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={720} height={540} className="relative aspect-[4/3] w-full rounded-[4px] object-cover" style={{ objectPosition: "center 25%" }} />
        </div>
        <p className={`${olho} mt-10`} style={{ color: corTexto }}>Sobre a {lead.nome}</p>
        <h2 className="mt-2 text-[40px] leading-[0.95]" style={anton}>{t.sobre[0]} {t.sobre[1]}</h2>
        <p className="mt-3 max-w-[36ch] text-[14.5px] leading-relaxed" style={{ color: "#ffffffb3" }}>
          Aqui entra a história de vocês, com fotos do espaço, dos professores e das turmas.
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3">
          {cartoes.map((c) => (
            <li key={c.nome} className="flex items-center gap-2 text-[13.5px] font-semibold">
              <Check aria-hidden="true" className="size-4 shrink-0" strokeWidth={3} style={{ color: corTexto }} /> {c.nome}
            </li>
          ))}
        </ul>
      </section>

      {/* Chamada final na cor do tema */}
      <section className="mx-4 mb-14 rounded-[4px] px-6 py-10" style={{ background: cor, color: naCor }}>
        <p className="text-[44px] leading-[0.95]" style={anton}>{t.cta[0]}</p>
        <p className="mt-3 max-w-[30ch] text-[14.5px] leading-relaxed opacity-85">{t.cta[1]}</p>
        <button type="button" onClick={zap} className="mt-6 inline-flex min-h-[48px] items-center gap-2.5 rounded-[3px] px-5 text-[12.5px] font-bold uppercase tracking-[0.14em]" style={{ background: FUNDO, color: "#ffffff" }}>
          {t.botao} <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      </section>

      <Rodape lead={lead} cidade={cidade} fundo="#08090b" cor="#ffffff" suave="#ffffffa6" acento={corTexto} nav={NAV} linha="#ffffff1f" marca={marca} />
    </div>
  );
}
