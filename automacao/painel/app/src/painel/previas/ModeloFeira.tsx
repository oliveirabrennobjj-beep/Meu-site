import type { CSSProperties } from "react";
import { Leaf, MapPin, Menu, MessageCircle, ShoppingBasket, Star } from "lucide-react";
import { Rodape, cartoesDe, enderecoDe, fatosBasicos, fotoDe, iniciais, notaDe, someCartao, type PropsModelo } from "./partes";

// Hortifrúti e produtos naturais. Base: o site do Brenno pra Kitanda Hortifruti: verde-escuro
// do começo ao fim, laranja nas ações, título gordo, foto em arco com etiqueta vermelha e selo
// redondo, categorias em cartão creme, "por que comprar aqui" e pedido pelo WhatsApp.

const VERDE = "#123a20";
const VERDE2 = "#1d5230";
const CREME = "#fbf8ef";
const LARANJA = "#f28c28";
const VERMELHO = "#d62b2b";
const NAV = ["Início", "Categorias", "Por que aqui", "Onde fica"];

export function ModeloFeira({ lead, t, capa, onCapaErro, ramoNome, cidade, demo }: PropsModelo) {
  const gordo: CSSProperties = { fontFamily: `"Outfit", sans-serif`, fontWeight: 800, letterSpacing: "-0.02em" };
  const pedir = demo(`este botão abre a conversa com a ${lead.nome} no WhatsApp, com a lista de compras.`);
  const mapa = demo("este botão mostra a rota no Google Maps.");
  const cartoes = cartoesDe(t);
  const n = notaDe(lead);
  const [d1, d2] = t.destaques ?? [[t.servicos[0][0], t.servicos[0][1]], [t.servicos[1][0], t.servicos[1][1]]];
  const pilula = "inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full text-[15px] font-bold";
  const roda = `${lead.nome} · ${cidade} · `.toUpperCase();

  const marca = (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="grid size-11 shrink-0 place-items-center rounded-full text-[15px]" style={{ ...gordo, background: "#ffffff", color: LARANJA }}>{iniciais(lead.nome)}</span>
      <span className="min-w-0">
        <span className="block truncate text-[17px] uppercase leading-none" style={gordo}>{lead.nome}</span>
        <span className="mt-1 block text-[10.5px] font-bold uppercase tracking-[0.16em]" style={{ color: LARANJA }}>{ramoNome}</span>
      </span>
    </span>
  );
  const titulo = (txt: string) => (
    <h2 className="flex items-start gap-2.5 text-[28px] leading-[1.08]" style={gordo}>
      <Leaf aria-hidden="true" className="mt-1.5 size-6 shrink-0" strokeWidth={2} style={{ color: "#7fd18b" }} /> {txt}
    </h2>
  );

  return (
    <div style={{ background: VERDE, color: "#ffffff" }}>
      <p className="flex items-center justify-center gap-2 px-4 py-2.5 text-[11.5px] font-semibold" style={{ background: "#3d8a3f" }}>
        <MessageCircle aria-hidden="true" className="size-3.5" /> Pedidos pelo WhatsApp em {cidade}
      </p>
      <header className="flex items-center justify-between gap-3 px-5 py-4">
        {marca}
        <span className="grid size-11 shrink-0 place-items-center rounded-[13px]" style={{ boxShadow: "inset 0 0 0 1.5px #ffffff33" }}>
          <Menu aria-hidden="true" className="size-5" />
        </span>
      </header>

      {/* Capa */}
      <section className="px-5 pb-12 pt-5">
        <h1 className="text-[42px] leading-[1.02] [overflow-wrap:anywhere]" style={gordo}>
          {t.titulo[0].replace(/,\s*$/, ".")}
          <span className="block" style={{ color: LARANJA }}>{t.titulo[1]}</span>
        </h1>
        <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed" style={{ color: "#ffffffcc" }}>{t.chamada}</p>
        <div className="mt-6 grid gap-2.5">
          <button type="button" onClick={pedir} className={pilula} style={{ background: LARANJA, color: "#1c1206" }}>
            <MessageCircle aria-hidden="true" className="size-5" /> {t.botao}
          </button>
          <button type="button" onClick={demo("este botão leva pras categorias da loja.")} className={pilula} style={{ boxShadow: "inset 0 0 0 1.5px #ffffff59" }}>
            Ver categorias
          </button>
        </div>
        <ul className="mt-7 grid gap-3.5">
          {[[Leaf, d1[0], d1[1]], [ShoppingBasket, d2[0], d2[1]], [MessageCircle, "Pelo WhatsApp", "Fale direto com a loja"]].map(([Icone, a, b]) => {
            const I = Icone as typeof Leaf;
            return (
              <li key={a as string} className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full" style={{ boxShadow: "inset 0 0 0 1.5px #7fd18b80", color: "#7fd18b" }}><I aria-hidden="true" className="size-5" /></span>
                <span>
                  <span className="block text-[15px] font-bold">{a as string}</span>
                  <span className="block text-[12.5px]" style={{ color: "#ffffffa6" }}>{b as string}</span>
                </span>
              </li>
            );
          })}
        </ul>

        {/* Foto em arco, etiqueta e selo redondo com o nome da loja */}
        <div className="relative mt-9">
          <img src={capa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={720} height={900} className="aspect-[4/4.3] w-full rounded-b-[26px] rounded-t-[999px] object-cover" style={{ boxShadow: `0 0 0 7px ${VERDE2}`, background: VERDE2 }} />
          <span className="absolute bottom-24 left-0 -rotate-6 rounded-[6px] px-3 py-1.5 text-[15px]" style={{ ...gordo, background: VERMELHO }}>{d1[0]}</span>
          <div className="absolute -bottom-6 -right-2 size-[104px]">
          <svg aria-hidden="true" viewBox="0 0 120 120" className="absolute inset-0 size-full">
            <circle cx="60" cy="60" r="58" fill={VERDE} stroke="#f2c94c" strokeWidth="2" strokeDasharray="3 4" />
            <defs><path id="roda-feira" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs>
            <text fill="#f2c94c" fontSize="10.5" fontWeight="700" letterSpacing="1.2" fontFamily="Roboto Demo, sans-serif">
              <textPath href="#roda-feira" textLength="270">{roda}</textPath>
            </text>
            <circle cx="60" cy="60" r="24" fill="#ffffff" />
          </svg>
          <Leaf aria-hidden="true" className="absolute left-1/2 top-1/2 size-6 -translate-x-1/2 -translate-y-1/2" style={{ color: LARANJA }} strokeWidth={2.4} />
          </div>
        </div>
      </section>

      {/* Categorias */}
      <section className="px-4 pb-12 pt-6">
        <div className="px-1">{titulo("Compre por categoria")}</div>
        <ul className="mt-6 grid grid-cols-2 gap-3">
          {cartoes.map((c) => (
            <li key={c.nome} className="rounded-[18px] p-2 text-center" style={{ background: CREME, color: VERDE }}>
              <img src={c.foto} alt="" width={480} height={480} onError={someCartao} className="aspect-square w-full rounded-[13px] object-cover" />
              <span className="mt-2.5 block text-[16px] leading-tight" style={gordo}>{c.nome}</span>
              <span className="mb-1.5 mt-0.5 block text-[12px]" style={{ color: "#123a20a6" }}>{c.linha}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Pedido pelo WhatsApp */}
      <section className="mx-4 mb-12 overflow-hidden rounded-[24px]" style={{ background: VERDE2 }}>
        <div className="px-6 pb-7 pt-8">
          <span className="grid size-12 place-items-center rounded-full" style={{ boxShadow: "inset 0 0 0 1.5px #f2c94c", color: "#f2c94c" }}><ShoppingBasket aria-hidden="true" className="size-6" /></span>
          <h2 className="mt-4 text-[30px] leading-[1.05]" style={{ ...gordo, color: "#f2c94c" }}>Mande sua lista pelo WhatsApp</h2>
          <p className="mt-3 text-[14.5px] leading-relaxed" style={{ color: "#ffffffcc" }}>A loja confirma o pedido e combina com você como receber.</p>
          <button type="button" onClick={pedir} className={`${pilula} mt-6`} style={{ background: LARANJA, color: "#1c1206" }}>
            <MessageCircle aria-hidden="true" className="size-5" /> Fazer pedido
          </button>
        </div>
        <div className="relative">
          <img src={fotoDe(t, 2)} alt="" width={720} height={540} className="aspect-[16/10] w-full object-cover" />
          <span className="absolute left-4 top-4 -rotate-3 rounded-[6px] px-3 py-1.5 text-[14px]" style={{ ...gordo, background: VERMELHO }}>{d2[0]}</span>
        </div>
      </section>

      {/* Por que comprar aqui: fatos reais */}
      <section className="px-4 pb-12">
        <div className="px-1">{titulo(`Por que comprar na ${lead.nome}`)}</div>
        <ul className="mt-6 grid gap-2.5">
          {fatosBasicos(lead, cidade, [Leaf, d1[0], d1[1]]).map(([Icone, a, b]) => (
            <li key={a} className="flex items-center gap-3.5 rounded-[16px] px-4 py-3.5" style={{ background: VERDE2 }}>
              <span className="grid size-10 shrink-0 place-items-center rounded-full" style={{ background: "#ffffff14", color: "#7fd18b" }}><Icone aria-hidden="true" className="size-[18px]" /></span>
              <span>
                <span className="block text-[15px] font-bold">{a}</span>
                <span className="block text-[12.5px]" style={{ color: "#ffffffa6" }}>{b}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Onde fica */}
      <section className="mx-4 mb-12 rounded-[24px] px-5 py-6" style={{ background: CREME, color: VERDE }}>
        <p className="flex items-center gap-2 text-[22px]" style={gordo}><MapPin aria-hidden="true" className="size-5" style={{ color: LARANJA }} /> {cidade}</p>
        <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "#123a20b3" }}>{enderecoDe(lead, cidade)}</p>
        {n.tem && (
          <p className="mt-2 flex items-center gap-1.5 text-[14px]">
            <Star aria-hidden="true" className="size-4" fill="#e0a526" stroke="none" /> <b>{n.nota}</b> no Google{n.avaliacoes ? ` · ${n.avaliacoes}` : ""}
          </p>
        )}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button type="button" onClick={pedir} className="min-h-[46px] rounded-full text-[13.5px] font-bold" style={{ background: LARANJA, color: "#1c1206" }}>Chamar no WhatsApp</button>
          <button type="button" onClick={mapa} className="min-h-[46px] rounded-full text-[13.5px] font-bold" style={{ boxShadow: `inset 0 0 0 1.5px ${VERDE}` }}>Como chegar</button>
        </div>
      </section>

      <Rodape lead={lead} cidade={cidade} fundo="#0c2916" cor="#ffffff" suave="#ffffffa6" acento={LARANJA} nav={NAV} linha="#ffffff1f" marca={marca} />
    </div>
  );
}
