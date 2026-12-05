import type { CSSProperties, ReactNode } from "react";
import { Check, MapPin, Menu, Star } from "lucide-react";
import { Rodape, cartoesDe, enderecoDe, fotoDe, iniciais, luz, notaDe, someCartao, type PropsModelo } from "./partes";

// Padaria, confeitaria e cafeteria. Base: os sites do Brenno (Padaria BNH e Bela Cafeteria):
// creme e café, serifa gorda, botão redondo, colagem de fotos com etiqueta na capa,
// vitrine com "Consulte" e "Pedir", bloco escuro com letra de mão, história e "passe aqui".

const CREME = "#fbf6ee";
const PAPEL = "#f3e7d6";
const CAFE = "#3a2214";
const TINTA = "#2c1a10";
const SUAVE = "#2c1a10b3";
const NAV = ["Início", "Vitrine", "Nossa história", "Contato"];

function Pilula({ children, onClick, caramelo, cheia = true, claro = false, className = "" }: {
  children: ReactNode; onClick: () => void; caramelo: string; cheia?: boolean; claro?: boolean; className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 text-[14px] font-semibold ${className}`}
      style={cheia ? { background: claro ? caramelo : CAFE, color: "#fff8ee" } : { boxShadow: `inset 0 0 0 1.5px ${claro ? "#fff8ee" : CAFE}`, color: claro ? "#fff8ee" : CAFE }}
    >
      {children}
    </button>
  );
}

export function ModeloPadaria({ lead, t, capa, onCapaErro, ramoNome, cidade, demo }: PropsModelo) {
  // A cor do tema vira o "caramelo"; se for clara demais pro creme, escurece só o texto.
  const caramelo = luz(t.destaque) > 0.4 ? `color-mix(in srgb, ${t.destaque} 60%, #000)` : t.destaque;
  const serif: CSSProperties = { fontFamily: `"Fraunces", Georgia, serif`, fontWeight: 600, letterSpacing: "-0.02em" };
  const mao: CSSProperties = { fontFamily: `"Caveat", cursive`, fontWeight: 600 };
  const pedir = demo(`este botão abre a conversa com a ${lead.nome} no WhatsApp, com a encomenda escrita.`);
  const mapa = demo("este botão mostra a rota no Google Maps.");
  const cartoes = cartoesDe(t);
  const n = notaDe(lead);
  const [d1, d2] = t.destaques ?? [[t.servicos[0][0], t.servicos[0][1]], [t.servicos[1][0], t.servicos[1][1]]];
  const segundo = /card[aá]pio/i.test(t.botao) ? "Como chegar" : "Ver cardápio";

  // Logo de carimbo: círculo com anel duplo, como o selo da BNH (aqui só com as iniciais da loja).
  const selo = (tam: number) => (
    <span
      className="grid shrink-0 place-items-center rounded-full"
      style={{ ...serif, width: tam, height: tam, fontSize: tam * 0.32, background: PAPEL, color: CAFE, boxShadow: `inset 0 0 0 2px ${PAPEL}, inset 0 0 0 3.5px ${caramelo}, 0 0 0 1px ${caramelo}55` }}
    >
      {iniciais(lead.nome)}
    </span>
  );
  const marca = (cor: string) => (
    <span className="flex min-w-0 items-center gap-3">
      {selo(50)}
      <span className="min-w-0">
        <span className="line-clamp-2 block text-[19px] leading-[1.05]" style={{ ...serif, color: cor }}>{lead.nome}</span>
        <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: cor === TINTA ? caramelo : "#e2b984" }}>{ramoNome}</span>
      </span>
    </span>
  );

  return (
    <div style={{ background: CREME, color: TINTA }}>
      <p className="px-4 py-2.5 text-[11.5px]" style={{ background: CAFE, color: "#f3e7d6" }}>
        Encomendas pelo WhatsApp em {cidade}. <button type="button" onClick={pedir} className="font-semibold underline underline-offset-2" style={{ color: "#e2b984" }}>Faça seu pedido</button>
      </p>

      {/* Capa */}
      <section style={{ background: PAPEL }}>
        <header className="flex items-center justify-between gap-3 px-5 py-4">
          {marca(TINTA)}
          <span className="grid size-11 shrink-0 place-items-center rounded-full" style={{ background: "#ead8bf" }}>
            <Menu aria-hidden="true" className="size-5" strokeWidth={1.8} />
          </span>
        </header>
        <div className="px-5 pt-5">
          <p className="text-[13px] font-semibold" style={{ color: caramelo }}>{ramoNome} em {cidade}</p>
          <h1 className="mt-3 text-[44px] leading-[1.02] [overflow-wrap:anywhere]" style={serif}>
            {t.titulo[0].replace(/,\s*$/, "")}
            <span className="block" style={{ color: caramelo }}>{t.titulo[1]}</span>
          </h1>
          <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed" style={{ color: SUAVE }}>{t.chamada}</p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Pilula caramelo={caramelo} onClick={pedir}>{t.botao}</Pilula>
            <Pilula caramelo={caramelo} onClick={segundo === "Como chegar" ? mapa : demo("este botão abre o cardápio com as fotos e os preços de vocês.")} cheia={false}>{segundo}</Pilula>
          </div>
          <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-5 text-[14px]" style={{ borderColor: "#2c1a1022" }}>
            {cartoes.map((c) => {
              const Icone = c.icone;
              return (
                <li key={c.nome} className="flex items-center gap-2">
                  <Icone aria-hidden="true" className="size-[18px] shrink-0" strokeWidth={1.6} style={{ color: caramelo }} /> {c.nome}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Colagem: arco grande, foto redonda, foto quadrada e etiquetas (sem preço) */}
        <div className="relative mx-5 mt-8 h-[400px]">
          <img src={capa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={720} height={900} className="absolute right-0 top-0 h-[340px] w-[74%] rounded-b-[26px] rounded-t-full object-cover" style={{ background: "#ead8bf" }} />
          <span className="absolute right-2 top-4">{selo(62)}</span>
          <img src={fotoDe(t, 3)} alt="" width={480} height={480} className="absolute bottom-6 left-0 size-[124px] rounded-full object-cover" style={{ boxShadow: `0 0 0 5px ${CREME}` }} />
          <img src={fotoDe(t, 4)} alt="" width={480} height={480} className="absolute bottom-0 right-4 size-[132px] rotate-[3deg] rounded-[14px] object-cover" style={{ boxShadow: `0 0 0 5px #ffffff, 0 18px 30px -18px #2c1a1080` }} />
          <span className="absolute left-1 top-[118px] -rotate-6 rounded-[6px] px-3 py-2 leading-none shadow-[0_10px_20px_-12px_rgba(0,0,0,.5)]" style={{ background: caramelo, color: "#fff8ee" }}>
            <span className="block text-[11px] font-semibold">{d1[1]}</span>
            <span className="mt-1 block text-[18px]" style={serif}>{d1[0]}</span>
          </span>
          <span className="absolute bottom-[136px] right-[120px] rotate-3 rounded-[6px] px-3 py-2 leading-none shadow-[0_10px_20px_-12px_rgba(0,0,0,.5)]" style={{ background: "#ffffff", color: TINTA }}>
            <span className="block text-[11px] font-semibold" style={{ color: caramelo }}>{d2[1]}</span>
            <span className="mt-1 block text-[16px]" style={serif}>{d2[0]}</span>
          </span>
        </div>
        <div className="h-10" />
      </section>

      {/* Vitrine */}
      <section className="px-4 pb-12 pt-12">
        <h2 className="px-1 text-[32px] leading-[1.05]" style={serif}>Mais pedidos da vitrine</h2>
        <p className="mt-2 px-1 text-[14px]" style={{ color: SUAVE }}>Os valores mudam com a fornada. A gente passa tudo pelo WhatsApp.</p>
        <ul className="mt-6 grid grid-cols-2 gap-3">
          {cartoes.map((c) => (
            <li key={c.nome} className="flex flex-col overflow-hidden rounded-[18px]" style={{ background: "#ffffff", boxShadow: "0 1px 0 #2c1a1014, 0 12px 28px -22px #2c1a1066" }}>
              <img src={c.foto} alt="" width={480} height={480} onError={someCartao} className="aspect-square w-full object-cover" />
              <span className="flex flex-1 flex-col px-3.5 pb-3.5 pt-3">
                <span className="text-[17px] leading-tight" style={serif}>{c.nome}</span>
                <span className="mt-1 flex-1 text-[12.5px] leading-snug" style={{ color: SUAVE }}>{c.linha}</span>
                <span className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-[11.5px]" style={{ color: SUAVE }}>Consulte</span>
                  <button type="button" onClick={pedir} className="rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold" style={{ boxShadow: `inset 0 0 0 1.5px ${TINTA}33` }}>Pedir</button>
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Bloco escuro com letra de mão */}
      <section style={{ background: CAFE, color: "#fff8ee" }}>
        <div className="relative">
          <img src={fotoDe(t, 2)} alt="" width={720} height={540} className="aspect-[4/3] w-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${CAFE}00 45%, ${CAFE}e6 100%)` }} />
          <p className="absolute bottom-4 left-5 -rotate-3 text-[30px] leading-none" style={{ ...mao, color: "#fff8ee" }}>{t.roteiro}</p>
        </div>
        <div className="px-5 pb-12 pt-6">
          <p className="text-[15px] italic" style={{ ...serif, fontWeight: 600, color: "#e2b984" }}>Encomendas</p>
          <h2 className="mt-2 text-[34px] leading-[1.04]" style={serif}>Do jeito que a casa faz</h2>
          <p className="mt-3 max-w-[36ch] text-[14.5px] leading-relaxed" style={{ color: "#fff8eebf" }}>
            Aqui entram as encomendas e os produtos da época de vocês, com fotos de verdade.
          </p>
          <ul className="mt-5 grid gap-2.5 text-[14px]">
            {[["Encomendas", "pelo WhatsApp"], ["Retirada", "no balcão"]].map(([a, b]) => (
              <li key={a} className="flex items-start gap-2.5">
                <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={2.4} style={{ color: "#e2b984" }} />
                <span><b className="font-semibold">{a}</b> <span style={{ color: "#fff8eebf" }}>{b}</span></span>
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <Pilula caramelo={caramelo} onClick={pedir} claro>Encomendar</Pilula>
            <button type="button" onClick={mapa} className="text-[14px] font-semibold underline underline-offset-4">Como chegar</button>
          </div>
        </div>
      </section>

      {/* Nossa história */}
      <section className="px-5 pb-12 pt-12" style={{ background: PAPEL }}>
        {/* A foto da própria loja (do Google) quando tem; senão a capa do estilo */}
        <img src={capa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={720} height={900} className="aspect-[4/3.4] w-full rounded-[22px] object-cover" style={{ background: "#ead8bf" }} />
        <span className="mt-8 inline-block px-3 py-1 text-[13px] font-semibold" style={{ ...serif, background: caramelo, color: "#fff8ee", clipPath: "polygon(0 0,100% 0,94% 50%,100% 100%,0 100%,6% 50%)" }}>Feito aqui</span>
        <h2 className="mt-3 text-[34px] leading-[1.04]" style={serif}>{t.sobre[0]} {t.sobre[1]}</h2>
        <p className="mt-3 max-w-[36ch] text-[14.5px] leading-relaxed" style={{ color: SUAVE }}>
          Aqui entra a história de vocês: desde quando a casa existe e o que sai do forno todo dia.
        </p>
      </section>

      {/* Passe aqui ou peça de casa */}
      <section className="px-4 pb-12 pt-12">
        <h2 className="px-1 text-[32px] leading-[1.05]" style={serif}>Passe aqui ou peça de casa</h2>
        <p className="mt-2 px-1 text-[14.5px]" style={{ color: SUAVE }}>No balcão ou pelo WhatsApp, como for melhor pra você.</p>
        <div className="mt-6 grid gap-3">
          <div className="rounded-[18px] px-5 py-5" style={{ background: "#ffffff" }}>
            <p className="flex items-center gap-2 text-[17px]" style={serif}><MapPin aria-hidden="true" className="size-4" style={{ color: caramelo }} /> Endereço</p>
            <p className="mt-2 text-[14px] leading-relaxed" style={{ color: SUAVE }}>{enderecoDe(lead, cidade)}</p>
            <button type="button" onClick={mapa} className="mt-3 text-[13.5px] font-semibold underline underline-offset-4" style={{ color: caramelo }}>Como chegar</button>
          </div>
          {n.tem && (
            <div className="flex items-center gap-4 rounded-[18px] px-5 py-5" style={{ background: "#ffffff" }}>
              <Star aria-hidden="true" className="size-7 shrink-0" fill="#e0a526" stroke="none" />
              <span>
                <span className="block text-[20px] leading-tight" style={serif}>{n.nota} no Google</span>
                <span className="block text-[13px]" style={{ color: SUAVE }}>{n.avaliacoes || "Avaliações de clientes"}</span>
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Chamada final */}
      <section className="mx-4 mb-12 flex flex-col items-center rounded-[26px] px-6 py-9 text-center" style={{ background: PAPEL }}>
        {selo(76)}
        <p className="mt-5 text-[30px] leading-[1.05]" style={serif}>{t.cta[0]}</p>
        <p className="mt-2 max-w-[30ch] text-[14.5px] leading-relaxed" style={{ color: SUAVE }}>{t.cta[1]}</p>
        <Pilula caramelo={caramelo} onClick={pedir} className="mt-6 w-full">{t.botao}</Pilula>
        <Pilula caramelo={caramelo} onClick={mapa} cheia={false} className="mt-2.5 w-full">Como chegar</Pilula>
      </section>

      <Rodape lead={lead} cidade={cidade} fundo={CAFE} cor="#fff8ee" suave="#fff8eeb3" acento="#e2b984" nav={NAV} linha="#ffffff1f" marca={marca("#fff8ee")} />
    </div>
  );
}
