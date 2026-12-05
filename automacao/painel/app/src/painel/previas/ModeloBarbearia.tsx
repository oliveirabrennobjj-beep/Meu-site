import type { CSSProperties } from "react";
import { CalendarCheck, Menu, MessageCircle, Star } from "lucide-react";
import { Botao, Rodape, cartoesDe, enderecoDe, fotoDe, iniciais, notaDe, realce, tintaSobre, type PropsModelo } from "./partes";

// Barbearia e tatuagem. Base: os sites do Brenno (Navalha e Barbearia Maya): escuro com dourado,
// título condensado, lista de serviços com "Consulte", foto com moldura deslocada, "por que a gente"
// com régua dourada, e o horário marcado em destaque (é o sistema que o Brenno vende pra barbearia).

const FUNDO = "#121110";
const CARTAO = "#1b1917";
const NAV = ["Início", "Serviços", "Sobre", "Agendar"];
const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const HORAS = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"];

export function ModeloBarbearia({ lead, t, capa, onCapaErro, ramoNome, cidade, demo }: PropsModelo) {
  const ouro = realce(t.destaque, 0.3);
  const naOuro = tintaSobre(ouro);
  const cond: CSSProperties = { fontFamily: `"Oswald", sans-serif`, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.01em" };
  const olho = "text-[10.5px] font-bold uppercase tracking-[0.26em]";
  const marcar = demo(`este botão abre a agenda da ${lead.nome}: o cliente escolhe o serviço, o dia e o horário.`);
  const cartoes = cartoesDe(t);
  const n = notaDe(lead);

  const marca = (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="grid size-10 shrink-0 place-items-center rounded-full text-[14px]" style={{ ...cond, boxShadow: `inset 0 0 0 1.5px ${ouro}`, color: ouro }}>{iniciais(lead.nome)}</span>
      <span className="min-w-0 truncate text-[18px] leading-none" style={cond}>{lead.nome}</span>
    </span>
  );

  return (
    <div style={{ background: FUNDO, color: "#f3ede3" }}>
      {/* Capa: foto em cima, texto embaixo (como na Maya) */}
      <section className="relative">
        <div className="relative">
          <img src={capa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={720} height={900} className="aspect-[4/4.2] w-full object-cover" style={{ objectPosition: "center 30%" }} />
          <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${FUNDO}cc 0%, ${FUNDO}00 26%, ${FUNDO}00 62%, ${FUNDO} 100%)` }} />
          <header className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 px-5 pt-4">
            {marca}
            <Menu aria-hidden="true" className="size-6 shrink-0" strokeWidth={1.5} />
          </header>
        </div>
        <div className="relative -mt-10 px-5 pb-10">
          <p className={`${olho} flex items-center gap-3`} style={{ color: ouro }}>
            <span aria-hidden="true" className="h-px w-8" style={{ background: ouro }} /> {ramoNome} em {cidade}
          </p>
          <h1 className="mt-3 text-[50px] leading-[0.98] [overflow-wrap:anywhere]" style={cond}>
            <span className="block">{t.titulo[0]}</span>
            <span className="block" style={{ color: ouro }}>{t.titulo[1]}</span>
          </h1>
          <p className="mt-3 max-w-[32ch] text-[15px] leading-relaxed" style={{ color: "#f3ede3c7" }}>{t.chamada}</p>
          <div className="mt-6 grid gap-2.5">
            <Botao onClick={marcar} fundo={ouro} cor={naOuro} className="w-full justify-between">{t.botao}</Botao>
            <Botao onClick={demo("este botão leva pra lista de serviços.")} cor="#f3ede3" contorno seta={false} className="w-full">Ver serviços</Botao>
          </div>
        </div>
      </section>

      {/* Serviços em lista, como cardápio de barbearia */}
      <section className="px-5 pb-12 pt-6">
        <h2 className="text-[38px] leading-none" style={cond}>Serviços</h2>
        <ul className="mt-6">
          {cartoes.map((c) => (
            <li key={c.nome} className="flex items-center justify-between gap-4 border-t py-5" style={{ borderColor: "#f3ede31f" }}>
              <span className="min-w-0">
                <span className="block text-[20px] leading-tight" style={cond}>{c.nome}</span>
                <span className="mt-1 block text-[13px]" style={{ color: "#f3ede399" }}>{c.linha}</span>
              </span>
              <button type="button" onClick={marcar} className="shrink-0 text-[11.5px] font-bold uppercase tracking-[0.16em]" style={{ color: ouro }}>Consulte</button>
            </li>
          ))}
        </ul>
        <p className="border-t pt-4 text-[12.5px]" style={{ borderColor: "#f3ede31f", color: "#f3ede399" }}>Valores sob consulta pelo WhatsApp.</p>
      </section>

      {/* Sobre: foto com moldura deslocada */}
      <section className="px-5 pb-12">
        <div className="relative mr-4">
          <span aria-hidden="true" className="absolute -bottom-3 -right-3 left-4 top-4" style={{ boxShadow: `inset 0 0 0 1px ${ouro}` }} />
          <img src={fotoDe(t, 2)} alt="" width={720} height={540} className="relative aspect-[4/4.4] w-full object-cover" />
        </div>
        <p className={`${olho} mt-10 flex items-center gap-3`} style={{ color: ouro }}>
          <span aria-hidden="true" className="h-px w-8" style={{ background: ouro }} /> Sobre a {lead.nome}
        </p>
        <h2 className="mt-3 text-[36px] leading-[1]" style={cond}>{t.sobre[0]} {t.sobre[1]}</h2>
        <p className="mt-3 max-w-[36ch] text-[14.5px] leading-relaxed" style={{ color: "#f3ede3b3" }}>
          Aqui entra a história de vocês, com fotos do espaço, da equipe e dos cortes.
        </p>
      </section>

      {/* Fotos */}
      <section className="grid grid-cols-2 gap-1.5 px-1.5 pb-12">
        <img src={fotoDe(t, 3)} alt="" width={480} height={480} className="aspect-square w-full object-cover" />
        <img src={fotoDe(t, 4)} alt="" width={480} height={480} className="aspect-square w-full object-cover" />
      </section>

      {/* Horário marcado */}
      <section className="mx-4 mb-12 px-5 pb-6 pt-7" style={{ background: CARTAO, boxShadow: `inset 0 0 0 1px ${ouro}40` }}>
        <p className={`${olho} flex items-center gap-2`} style={{ color: ouro }}>
          <CalendarCheck aria-hidden="true" className="size-4" /> Agenda online
        </p>
        <h2 className="mt-3 text-[32px] leading-[1.02]" style={cond}>{t.cta[0]}</h2>
        <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "#f3ede3b3" }}>{t.cta[1]}</p>
        <ul className="mt-5 grid grid-cols-6 gap-1.5 text-center text-[11.5px] font-semibold">
          {DIAS.map((d, i) => (
            <li key={d} className="rounded-[3px] py-2" style={i === 1 ? { background: ouro, color: naOuro } : { boxShadow: "inset 0 0 0 1px #f3ede326" }}>{d}</li>
          ))}
        </ul>
        <ul className="mt-2 grid grid-cols-3 gap-1.5 text-center text-[13px] font-semibold">
          {HORAS.map((h, i) => (
            <li key={h} className="rounded-[3px] py-2.5" style={i === 2 ? { background: ouro, color: naOuro } : { boxShadow: "inset 0 0 0 1px #f3ede326", opacity: i === 4 ? 0.35 : 1 }}>{h}</li>
          ))}
        </ul>
        <p className="mt-2 text-[11px]" style={{ color: "#f3ede380" }}>Dias e horários de exemplo.</p>
        <Botao onClick={marcar} fundo={ouro} cor={naOuro} className="mt-5 w-full justify-between">Confirmar no WhatsApp</Botao>
      </section>

      {/* Onde fica + nota */}
      <section className="mx-4 mb-12 grid gap-4 border-t pt-8" style={{ borderColor: "#f3ede31f" }}>
        <h2 className="text-[30px] leading-none" style={cond}>Onde fica</h2>
        <p className="text-[14.5px] leading-relaxed" style={{ color: "#f3ede3c7" }}>{enderecoDe(lead, cidade)}</p>
        {n.tem && (
          <p className="flex items-center gap-2 text-[14px] font-semibold">
            <Star aria-hidden="true" className="size-4" fill={ouro} stroke="none" /> {n.nota} no Google{n.avaliacoes ? ` · ${n.avaliacoes}` : ""}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2.5">
          <Botao onClick={demo("este botão mostra a rota no Google Maps.")} cor="#f3ede3" contorno seta={false} className="w-full px-3">Como chegar</Botao>
          <Botao onClick={marcar} fundo="#25d366" cor="#ffffff" seta={false} className="w-full px-3">
            <MessageCircle aria-hidden="true" className="size-4" /> WhatsApp
          </Botao>
        </div>
      </section>

      <Rodape lead={lead} cidade={cidade} fundo="#0b0a09" cor="#f3ede3" suave="#f3ede3a6" acento={ouro} nav={NAV} linha="#ffffff1f" marca={marca} />
    </div>
  );
}
