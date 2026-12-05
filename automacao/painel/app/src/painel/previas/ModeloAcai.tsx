import type { CSSProperties } from "react";
import { ArrowRight, MapPin, Menu, MessageCircle, Sparkles, Star } from "lucide-react";
import { Rodape, cartoesDe, enderecoDe, iniciais, notaDe, someCartao, fotoDe, type PropsModelo } from "./partes";

// Açaí e sorveteria. Base: o site do Brenno pro Açaí do Rei: capa roxa com bolhas, título gordo
// em caixa alta com uma palavra em letra de mão amarela, botão amarelo, fotos tortinhas com borda,
// queridinhos em cartão branco, "monte o seu" em 3 passos e onde fica com mapa desenhado.

const AMARELO = "#ffd23f";
const NO_AMARELO = "#2a1240";
const NAV = ["Início", "Queridinhos", "Monte o seu", "Onde fica"];

export function ModeloAcai({ lead, t, capa, onCapaErro, ramoNome, cidade, demo }: PropsModelo) {
  const roxo = t.destaque;
  const noite = `color-mix(in srgb, ${roxo} 40%, #0d0218)`;
  const gordo: CSSProperties = { fontFamily: `"Outfit", sans-serif`, fontWeight: 800, letterSpacing: "-0.02em" };
  const mao: CSSProperties = { fontFamily: `"Yellowtail", cursive`, fontWeight: 400, letterSpacing: 0, textTransform: "none" };
  const olho = "text-[11px] font-bold uppercase tracking-[0.22em]";
  const pedir = demo(`este botão abre a conversa com a ${lead.nome} no WhatsApp, com o pedido escrito.`);
  const mapa = demo("este botão mostra a rota no Google Maps.");
  const cartoes = cartoesDe(t);
  const n = notaDe(lead);
  const coisa = /sorvet/i.test(ramoNome) ? "sorvete" : "açaí";
  const [d1, d2] = t.destaques ?? [[t.servicos[0][0], t.servicos[0][1]], [t.servicos[1][0], t.servicos[1][1]]];
  const fundoRoxo = `radial-gradient(120% 60% at 100% 0%, color-mix(in srgb, ${roxo} 60%, #ff3d9a) 0%, transparent 55%), linear-gradient(165deg, ${noite} 0%, ${roxo} 70%)`;

  const marca = (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="grid size-11 shrink-0 place-items-center rounded-full text-[15px]" style={{ ...gordo, background: AMARELO, color: NO_AMARELO }}>{iniciais(lead.nome)}</span>
      <span className="min-w-0 truncate text-[18px] leading-none" style={gordo}>{lead.nome}</span>
    </span>
  );
  const pilula = "inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full text-[15px] font-bold";

  return (
    <div style={{ background: t.fundo, color: t.tinta }}>
      {/* Capa roxa com bolhas e colagem */}
      <section className="relative overflow-hidden rounded-b-[34px] pb-10 text-white @5xl:rounded-b-[64px] @5xl:pb-24" style={{ background: fundoRoxo }}>
        <span aria-hidden="true" className="absolute -left-24 top-[420px] size-[300px] rounded-full opacity-40 @5xl:-left-40 @5xl:top-[380px] @5xl:size-[520px]" style={{ background: `color-mix(in srgb, ${roxo} 50%, #ff3d9a)` }} />
        <span aria-hidden="true" className="absolute -right-20 bottom-24 size-[220px] rounded-[42%] opacity-30 @5xl:-right-24 @5xl:bottom-10 @5xl:size-[360px]" style={{ background: "#ffffff" }} />
        <header className="relative flex items-center justify-between gap-3 px-5 pt-4 @5xl:mx-auto @5xl:max-w-[1280px] @5xl:gap-10 @5xl:px-16 @5xl:pt-8">
          {marca}
          <nav aria-label="Menu" className="hidden items-center gap-9 text-[15px] font-semibold @5xl:flex" style={{ color: "#ffffffd9" }}>
            {NAV.map((x) => <span key={x}>{x}</span>)}
          </nav>
          <button type="button" onClick={pedir} className="hidden min-h-[50px] items-center gap-2 rounded-full px-7 text-[15px] font-bold @5xl:inline-flex" style={{ background: AMARELO, color: NO_AMARELO }}>
            <MessageCircle aria-hidden="true" className="size-5" /> Pedir agora
          </button>
          <span className="grid size-11 shrink-0 place-items-center rounded-[13px] @5xl:hidden" style={{ background: "#ffffff1f" }}>
            <Menu aria-hidden="true" className="size-5" />
          </span>
        </header>

        <div className="relative @5xl:mx-auto @5xl:grid @5xl:max-w-[1280px] @5xl:grid-cols-[1.05fr_1fr] @5xl:items-center @5xl:gap-12 @5xl:px-16 @5xl:pt-10">
          <div className="relative px-5 @5xl:px-0">
            <p className={`${olho} mt-9 @5xl:mt-0 @5xl:text-[13px]`} style={{ color: "#ffffffcc" }}>{ramoNome} em {cidade}</p>
            <h1 className="mt-3 uppercase [overflow-wrap:anywhere] @5xl:mt-5" style={gordo}>
              <span className="block text-[44px] leading-[0.98] @5xl:text-[92px] @5xl:leading-[0.94]">{t.titulo[0].replace(/,\s*$/, "")}</span>
              <span className="mt-1 block text-[50px] leading-[1.05] @5xl:mt-2 @5xl:text-[104px]" style={{ ...mao, color: AMARELO }}>{t.titulo[1]}</span>
            </h1>
            <p className="mt-4 max-w-[33ch] text-[15px] leading-relaxed @5xl:mt-6 @5xl:max-w-[42ch] @5xl:text-[19px]" style={{ color: "#ffffffd9" }}>{t.chamada}</p>
            <div className="mt-6 grid gap-2.5 @5xl:mt-9 @5xl:flex @5xl:gap-4">
              <button type="button" onClick={pedir} className={`${pilula} @5xl:min-h-[58px] @5xl:w-auto @5xl:px-9 @5xl:text-[16px]`} style={{ background: AMARELO, color: NO_AMARELO, boxShadow: "0 14px 28px -16px #000" }}>
                <MessageCircle aria-hidden="true" className="size-5" /> {t.botao}
              </button>
              <button type="button" onClick={demo("este botão leva pros produtos mais pedidos.")} className={`${pilula} @5xl:min-h-[58px] @5xl:w-auto @5xl:px-9 @5xl:text-[16px]`} style={{ boxShadow: "inset 0 0 0 1.5px #ffffffb3", color: "#ffffff" }}>
                Ver os queridinhos
              </button>
            </div>
            <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] font-semibold @5xl:mt-8 @5xl:gap-x-8 @5xl:text-[16px]">
              <span className="flex items-center gap-1.5"><Sparkles aria-hidden="true" className="size-4" style={{ color: AMARELO }} /> {d1[0]}</span>
              <span className="flex items-center gap-1.5"><Sparkles aria-hidden="true" className="size-4" style={{ color: AMARELO }} /> {d2[0]}</span>
            </p>
          </div>

          <div className="relative mx-3 mt-8 h-[330px] @5xl:mx-0 @5xl:mt-0 @5xl:h-[600px]">
            <img src={fotoDe(t, 3)} alt="" width={480} height={480} className="absolute bottom-0 left-0 w-[40%] -rotate-[8deg] rounded-[18px] object-cover @5xl:bottom-6 @5xl:w-[38%] @5xl:rounded-[26px]" style={{ aspectRatio: "1", boxShadow: "0 0 0 4px #ffffff, 0 20px 30px -18px #000" }} />
            <img src={fotoDe(t, 4)} alt="" width={480} height={480} className="absolute bottom-3 right-0 w-[40%] rotate-[7deg] rounded-[18px] object-cover @5xl:bottom-12 @5xl:w-[38%] @5xl:rounded-[26px]" style={{ aspectRatio: "1", boxShadow: "0 0 0 4px #ffffff, 0 20px 30px -18px #000" }} />
            <img src={capa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={720} height={900} className="absolute left-1/2 top-2 w-[56%] -translate-x-1/2 -rotate-[3deg] rounded-[22px] object-cover @5xl:top-0 @5xl:w-[60%] @5xl:rounded-[32px]" style={{ aspectRatio: "4 / 5", boxShadow: "0 0 0 5px #ffffff, 0 26px 40px -20px #000", background: t.mancha }} />
            <p className="absolute -top-4 right-2 rotate-[-8deg] text-[26px] leading-none @5xl:-top-12 @5xl:right-0 @5xl:text-[46px]" style={{ ...mao, color: AMARELO }}>Peça o seu!</p>
          </div>
        </div>
      </section>

      {/* Queridinhos */}
      <section className="px-4 pb-12 pt-12 @5xl:mx-auto @5xl:max-w-[1280px] @5xl:px-16 @5xl:pb-24 @5xl:pt-24">
        <p className={`${olho} px-1 text-center @5xl:text-[13px]`} style={{ color: roxo }}>Do cardápio</p>
        <h2 className="mt-2 px-1 text-center text-[30px] leading-[1.05] @5xl:mt-4 @5xl:text-[56px]" style={gordo}>
          Os <span className="text-[36px] @5xl:text-[68px]" style={{ ...mao, color: roxo }}>queridinhos</span> da casa
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 @5xl:mt-12 @5xl:grid-cols-4 @5xl:gap-6">
          {cartoes.map((c) => (
            <li key={c.nome} className="flex flex-col overflow-hidden rounded-[20px]" style={{ background: "#ffffff", boxShadow: "0 16px 30px -22px #2b0e3666" }}>
              <img src={c.foto} alt="" width={480} height={480} onError={someCartao} className="aspect-square w-full object-cover" />
              <span className="flex flex-1 flex-col px-3.5 pb-3.5 pt-3 @5xl:px-5 @5xl:pb-5 @5xl:pt-4">
                <span className="text-[15.5px] leading-tight @5xl:text-[20px]" style={gordo}>{c.nome}</span>
                <span className="mt-1 flex-1 text-[12.5px] leading-snug @5xl:mt-1.5 @5xl:text-[14.5px]" style={{ color: t.suave }}>{c.linha}</span>
                <span className="mt-2.5 text-[11.5px] font-bold @5xl:text-[13px]" style={{ color: roxo }}>Consulte no WhatsApp</span>
                <button type="button" onClick={pedir} className="mt-2.5 min-h-[40px] rounded-full text-[13.5px] font-bold @5xl:mt-4 @5xl:min-h-[48px] @5xl:text-[15px]" style={{ background: AMARELO, color: NO_AMARELO }}>Pedir este</button>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Monte o seu: sequência de verdade */}
      <section className="relative mx-4 mb-12 overflow-hidden rounded-[28px] px-6 pb-8 pt-8 text-white @5xl:mx-auto @5xl:mb-24 @5xl:max-w-[1152px] @5xl:rounded-[44px] @5xl:py-16 @5xl:pl-16 @5xl:pr-[44%]" style={{ background: fundoRoxo }}>
        <img src={fotoDe(t, 2)} alt="" width={720} height={540} className="absolute inset-y-0 right-0 hidden h-full w-[40%] object-cover @5xl:block" />
        <div aria-hidden="true" className="absolute inset-y-0 right-[28%] hidden w-[14%] @5xl:block" style={{ background: `linear-gradient(90deg, ${roxo}, transparent)` }} />
        <p className={`${olho} relative @5xl:text-[13px]`} style={{ color: AMARELO }}>Do seu jeito</p>
        <h2 className="relative mt-3 text-[32px] leading-[1.05] @5xl:text-[56px]" style={gordo}>
          Monte seu <span className="text-[40px] @5xl:text-[70px]" style={{ ...mao, color: AMARELO }}>{coisa}</span>
        </h2>
        <p className="relative mt-2 max-w-[32ch] text-[14.5px] leading-relaxed @5xl:mt-4 @5xl:max-w-[40ch] @5xl:text-[17px]" style={{ color: "#ffffffcc" }}>Quem manda é você: escolha o tamanho, os adicionais e mande no WhatsApp.</p>
        <ol className="relative mt-6 grid gap-4 @5xl:mt-10 @5xl:grid-cols-3 @5xl:gap-4">
          {["Escolha o tamanho", "Capriche nos adicionais", "Peça no WhatsApp"].map((p, i) => (
            <li key={p} className="flex items-center gap-3.5 text-[15px] font-semibold @5xl:flex-col @5xl:items-start @5xl:gap-4 @5xl:rounded-[22px] @5xl:p-5 @5xl:text-[16.5px] @5xl:leading-snug" style={{ background: "#ffffff14" }}>
              <span className="grid size-9 shrink-0 place-items-center rounded-full text-[15px] @5xl:size-12 @5xl:text-[19px]" style={{ ...gordo, background: AMARELO, color: NO_AMARELO }}>{i + 1}</span>
              {p}
            </li>
          ))}
        </ol>
        <button type="button" onClick={pedir} className={`${pilula} relative mt-7 @5xl:mt-10 @5xl:min-h-[56px] @5xl:w-auto @5xl:px-9 @5xl:text-[16px]`} style={{ background: AMARELO, color: NO_AMARELO }}>
          Montar o meu <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      </section>

      {/* Onde fica */}
      <section className="px-5 pb-12 @5xl:mx-auto @5xl:grid @5xl:max-w-[1152px] @5xl:grid-cols-[1fr_1.15fr] @5xl:items-center @5xl:gap-16 @5xl:px-0 @5xl:pb-24">
        <div>
          <p className={`${olho} @5xl:text-[13px]`} style={{ color: roxo }}>Onde fica</p>
          <h2 className="mt-2 text-[32px] leading-[1.05] @5xl:mt-4 @5xl:text-[56px]" style={gordo}>
            Pertinho de <span className="text-[38px] @5xl:text-[68px]" style={{ ...mao, color: roxo }}>você</span>
          </h2>
          <p className="mt-3 text-[15px] font-semibold @5xl:mt-6 @5xl:text-[18px]">{enderecoDe(lead, cidade)}</p>
          {n.tem && (
            <p className="mt-2 flex items-center gap-1.5 text-[14px] @5xl:mt-3 @5xl:text-[16px]">
              <Star aria-hidden="true" className="size-4" fill="#f5b301" stroke="none" /> <b>{n.nota}</b> no Google{n.avaliacoes ? ` · ${n.avaliacoes}` : ""}
            </p>
          )}
          <div className="mt-5 grid grid-cols-2 gap-2.5 @5xl:mt-8 @5xl:max-w-[440px] @5xl:gap-3">
            <button type="button" onClick={pedir} className="min-h-[48px] rounded-full text-[14px] font-bold @5xl:min-h-[56px] @5xl:text-[15.5px]" style={{ background: roxo, color: t.noDestaque }}>Pedir no WhatsApp</button>
            <button type="button" onClick={mapa} className="min-h-[48px] rounded-full text-[14px] font-bold @5xl:min-h-[56px] @5xl:text-[15.5px]" style={{ boxShadow: `inset 0 0 0 2px ${roxo}`, color: roxo }}>Como chegar</button>
          </div>
        </div>
        {/* Mapa desenhado (ilustração, não é o mapa real) */}
        <div className="relative mt-6 h-[190px] overflow-hidden rounded-[26px] @5xl:mt-0 @5xl:h-[400px] @5xl:rounded-[36px]" style={{ background: t.mancha }}>
          <svg aria-hidden="true" viewBox="0 0 360 190" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path d="M0 52 H360 M0 138 H360 M92 0 L70 190 M250 0 L282 190" stroke="#ffffff" strokeWidth="16" fill="none" />
            <path d="M0 170 C90 120 170 190 360 110" stroke={`color-mix(in srgb, ${roxo} 25%, #ffffff)`} strokeWidth="12" fill="none" />
          </svg>
          <MapPin aria-hidden="true" className="absolute left-1/2 top-[52px] size-12 -translate-x-1/2 -translate-y-1/2" fill={roxo} stroke="#ffffff" strokeWidth={1.5} />
          <button type="button" onClick={mapa} className="absolute bottom-4 left-4 rounded-full px-4 py-2.5 text-[13px] font-bold shadow-[0_10px_20px_-12px_rgba(0,0,0,.5)]" style={{ background: "#ffffff", color: roxo }}>
            Abrir no Google Maps →
          </button>
        </div>
      </section>

      <Rodape lead={lead} cidade={cidade} fundo={noite} cor="#ffffff" suave="#ffffffb3" acento={AMARELO} nav={NAV} linha="#ffffff1f" marca={marca} />
    </div>
  );
}
