import type { CSSProperties } from "react";
import { ArrowRight, CalendarDays, Heart, Instagram, Menu, ShoppingBag, Sparkles } from "lucide-react";
import { Botao, Diferenciais, Rodape, cartoesDe, fatosBasicos, fotoDe, realce, someCartao, tintaSobre, type PropsModelo } from "./partes";

// Moda, cosméticos, ótica, joias, flores, variedades, salão, pilates, yoga (claro, referência Élevé)
// e pousada, estética e massagem (escuro com dourado, referência Majestic). Serifa, categorias em
// círculo, grade limpa de produtos, faixa de vantagens, banners divididos, "inspire-se" e sobre.

export function ModeloEditorial({ lead, t, capa, onCapaErro, ramoNome, cidade, demo, noite, hospedagem }: PropsModelo & { noite: boolean; hospedagem: boolean }) {
  const fundo = noite ? "#100e0c" : t.fundo;
  const cartao = noite ? "#1a1714" : t.cartao;
  const tinta = noite ? "#f3ede3" : t.tinta;
  const suave = noite ? "#f3ede3a6" : t.suave;
  const ouro = noite ? "#c8a45c" : t.destaque;
  const naOuro = noite ? "#100e0c" : t.noDestaque;
  const mancha = noite ? "#221e19" : t.mancha;
  const linha = `color-mix(in srgb, ${tinta} 14%, transparent)`;
  const serif: CSSProperties = {
    fontFamily: `"Cormorant Garamond", Georgia, serif`,
    fontWeight: 600,
    textTransform: noite && !hospedagem ? "uppercase" : undefined,
    letterSpacing: noite && !hospedagem ? "0.02em" : "-0.005em",
  };
  const olho = "text-[10.5px] font-bold uppercase tracking-[0.26em]";
  const verbo = hospedagem ? "reservar" : /hor[aá]rio|agend|aula/i.test(t.botao) ? "agendar" : "pedir";
  const zap = demo(`este botão abre a conversa com a ${lead.nome} no WhatsApp pra ${verbo}.`);
  const ver = demo("este botão abre a lista completa, com as fotos e os preços de vocês.");
  const cartoes = cartoesDe(t);
  const [d1, d2] = t.destaques ?? [[t.servicos[0][0], t.servicos[0][1]], [t.servicos[1][0], t.servicos[1][1]]];
  const campos: [string, string][] = hospedagem
    ? [["Entrada", "Escolha a data"], ["Saída", "Escolha a data"], ["Hóspedes", "Quantos?"]]
    : [["Serviço", t.servicos[0][0]], ["Dia", "Escolha"], ["Horário", "Escolha"]];
  const ouroNoEscuro = noite ? ouro : realce(t.destaque, 0.3);
  // Pousada: botão cor de tijolo, como no site do Hotel Patropi.
  const TIJOLO = "#b4532a";

  const marca = (cor: string, sub: string) => (
    <span className="block min-w-0 text-center">
      <span className="block truncate text-[23px] uppercase leading-none tracking-[0.14em]" style={{ ...serif, textTransform: "uppercase", color: cor }}>{lead.nome}</span>
      <span className="mt-1.5 block truncate text-[9.5px] font-bold uppercase tracking-[0.3em]" style={{ color: sub }}>{ramoNome}</span>
    </span>
  );

  return (
    <div style={{ background: fundo, color: tinta }}>
      <p className="px-4 py-2.5 text-center text-[10.5px] font-semibold uppercase tracking-[0.2em]" style={{ background: noite ? ouro : t.tinta, color: noite ? naOuro : t.fundo }}>
        Atendimento pelo WhatsApp · {cidade}
      </p>
      <header className="grid grid-cols-[28px_1fr_28px] items-center gap-3 border-b px-4 py-4" style={{ borderColor: linha }}>
        <Menu aria-hidden="true" className="size-5" strokeWidth={1.5} />
        {marca(tinta, ouro)}
        {verbo === "pedir" ? <ShoppingBag aria-hidden="true" className="size-5" strokeWidth={1.5} /> : <CalendarDays aria-hidden="true" className="size-5" strokeWidth={1.5} />}
      </header>
      {/* Loja: linha de categorias embaixo da marca (como no site da Ótica Ximenes) */}
      {!noite && verbo === "pedir" && (
        <nav aria-label="Categorias" className="flex gap-5 overflow-hidden whitespace-nowrap border-b px-4 py-3 text-[13px]" style={{ borderColor: linha, color: suave }}>
          {cartoes.map((c) => <span key={c.nome} className="shrink-0">{c.nome}</span>)}
        </nav>
      )}

      {/* Capa */}
      <section className="relative overflow-hidden" style={{ background: noite ? "#000000" : mancha, color: "#ffffff" }}>
        <img src={capa} crossOrigin="anonymous" onError={onCapaErro} alt="" width={720} height={900} className="aspect-[4/5.2] w-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,.12) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,.5) 38%, rgba(0,0,0,.84) 62%, rgba(0,0,0,.9) 100%)" }} />
        <div className="absolute inset-x-0 bottom-0 px-6 pb-8">
          <p className={olho} style={{ color: "#ffffffe0" }}>{ramoNome} em {cidade}</p>
          <h1 className={`mt-3 leading-[0.96] [overflow-wrap:anywhere] ${noite && !hospedagem ? "text-[42px]" : "text-[50px]"}`} style={serif}>
            <span className="block">{t.titulo[0].replace(/,$/, "")}</span>
            <span className="block" style={hospedagem ? { fontStyle: "italic", fontWeight: 500 } : undefined}>{t.titulo[1]}</span>
          </h1>
          <p className="mt-3 max-w-[32ch] text-[14.5px] leading-relaxed" style={{ color: "#ffffffd9" }}>{t.chamada}</p>
          <Botao onClick={zap} fundo={hospedagem ? TIJOLO : noite ? ouro : "#ffffff"} cor={hospedagem ? "#ffffff" : noite ? naOuro : "#1a1714"} className="mt-6">{t.botao}</Botao>
        </div>
      </section>

      {/* Reserva / agendamento rápido (só no escuro, como no hotel da referência) */}
      {noite && (
        <section className="mx-4 -mt-px border px-4 pb-4 pt-3" style={{ background: cartao, borderColor: `${ouro}55` }}>
          <ul className="grid grid-cols-3">
            {campos.map(([rotulo, valor], i) => (
              <li key={rotulo} className="px-2 py-2" style={{ borderLeft: i ? `1px solid ${ouro}33` : undefined }}>
                <span className="block text-[9.5px] font-bold uppercase tracking-[0.2em]" style={{ color: ouro }}>{rotulo}</span>
                <span className="mt-1 block truncate text-[13px]" style={{ color: suave }}>{valor}</span>
              </li>
            ))}
          </ul>
          <Botao onClick={zap} fundo={hospedagem ? TIJOLO : ouro} cor={hospedagem ? "#ffffff" : naOuro} className="mt-3 w-full justify-between">{hospedagem ? "Escolher datas" : "Ver horários"}</Botao>
        </section>
      )}

      {/* Categorias em círculo */}
      <section className="px-4 pb-10 pt-12 text-center">
        <p className={olho} style={{ color: ouro }}>{hospedagem ? "A pousada" : "Escolha por categoria"}</p>
        <h2 className="mt-2 text-[38px] leading-none" style={serif}>{hospedagem ? "Pra sua estadia" : "O que tem aqui"}</h2>
        <ul className="mt-8 grid grid-cols-4 gap-2">
          {cartoes.map((c) => {
            const Icone = c.icone;
            return (
              <li key={c.nome} className="flex flex-col items-center gap-2.5">
                <span className="grid size-[74px] place-items-center rounded-full" style={{ background: mancha, color: ouro, boxShadow: `inset 0 0 0 1px ${ouro}66` }}>
                  <Icone aria-hidden="true" className="size-7" strokeWidth={1.2} />
                </span>
                <span className="text-[16px] leading-[1.05]" style={{ ...serif, textTransform: undefined, letterSpacing: 0 }}>{c.nome}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Grade limpa */}
      <section className="px-4 pb-12">
        <div className="flex items-end justify-between gap-3 border-t pt-8" style={{ borderColor: linha }}>
          <h2 className="text-[34px] leading-none" style={serif}>{hospedagem ? "Os espaços" : "Destaques"}</h2>
          <button type="button" onClick={ver} className="inline-flex shrink-0 items-center gap-1.5 pb-1 text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: ouro }}>
            Ver tudo <ArrowRight aria-hidden="true" className="size-3.5" />
          </button>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-7">
          {cartoes.map((c) => (
            <li key={c.nome} className="flex flex-col">
              <span className="relative block">
                <img src={c.foto} alt="" width={480} height={480} onError={someCartao} className="aspect-[3/4] w-full object-cover" style={{ background: mancha }} />
                <span className="absolute right-2 top-2 grid size-8 place-items-center rounded-full" style={{ background: noite ? "#100e0ccc" : "#ffffffd9", color: noite ? ouro : t.tinta }}>
                  <Heart aria-hidden="true" className="size-4" strokeWidth={1.6} />
                </span>
              </span>
              <span className="mt-3 text-[20px] leading-[1.02]" style={{ ...serif, textTransform: undefined, letterSpacing: 0 }}>{c.nome}</span>
              <span className="mt-1 text-[12.5px] leading-snug" style={{ color: suave }}>{c.linha}</span>
              <button type="button" onClick={zap} className="mt-2 self-start text-[11px] font-bold uppercase tracking-[0.16em] underline underline-offset-4" style={{ color: ouro }}>Consultar</button>
            </li>
          ))}
        </ul>
      </section>

      {/* Vantagens */}
      <section className="border-y" style={{ background: cartao, borderColor: linha }}>
        <Diferenciais
          itens={fatosBasicos(lead, cidade, [Sparkles, "Tudo explicado", "Tire dúvidas antes de escolher"])}
          corIcone={ouro}
          corTexto={tinta}
          corSuave={suave}
          linha={linha}
        />
      </section>

      {/* Banners divididos */}
      <section className="grid gap-3 px-4 py-12">
        <div className="relative overflow-hidden" style={{ color: "#ffffff" }}>
          <img src={fotoDe(t, 2)} alt="" width={720} height={540} className="aspect-[4/3] w-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(0,0,0,.62) 0%, rgba(0,0,0,0) 70%)" }} />
          <div className="absolute inset-y-0 left-0 flex w-[66%] flex-col justify-center px-6">
            <p className="text-[34px] leading-[0.98]" style={serif}>{d1[0]}</p>
            <p className="mt-2 text-[13.5px] leading-snug" style={{ color: "#ffffffd0" }}>{d1[1]}</p>
            <button type="button" onClick={ver} className="mt-4 inline-flex items-center gap-1.5 self-start border-b pb-1 text-[11px] font-bold uppercase tracking-[0.18em]">
              Conhecer <ArrowRight aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-[1fr_44%] overflow-hidden" style={{ background: noite ? ouro : t.tinta, color: noite ? naOuro : t.fundo }}>
          <div className="flex flex-col justify-center px-6 py-7">
            <p className="text-[30px] leading-[0.98]" style={serif}>{d2[0]}</p>
            <p className="mt-2 text-[13px] leading-snug opacity-80">{d2[1]}</p>
            <button type="button" onClick={zap} className="mt-4 inline-flex items-center gap-1.5 self-start border-b pb-1 text-[11px] font-bold uppercase tracking-[0.18em]">
              {verbo === "reservar" ? "Reservar" : verbo === "agendar" ? "Agendar" : "Quero"} <ArrowRight aria-hidden="true" className="size-3.5" />
            </button>
          </div>
          <img src={fotoDe(t, 4)} alt="" width={480} height={480} className="h-full min-h-[200px] w-full object-cover" />
        </div>
      </section>

      {/* Sobre */}
      <section className="mx-4 mb-12 px-5 py-10 text-center" style={{ background: noite ? cartao : mancha }}>
        <p className={olho} style={{ color: noite ? ouro : t.destaque }}>Sobre a {lead.nome}</p>
        <h2 className="mt-3 text-[34px] leading-[1]" style={serif}>{t.sobre[0]} {t.sobre[1]}</h2>
        <p className="mx-auto mt-3 max-w-[34ch] text-[14.5px] leading-relaxed" style={{ color: suave }}>
          Aqui entra a história de vocês, com fotos do espaço e de quem atende.
        </p>
        <Botao onClick={zap} fundo={noite ? ouro : t.tinta} cor={noite ? naOuro : tintaSobre(t.tinta)} className="mt-6">{t.botao}</Botao>
        <button type="button" onClick={demo("este botão abre o Instagram de vocês.")} className="mx-auto mt-5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em]">
          <Instagram aria-hidden="true" className="size-4" /> Siga no Instagram
        </button>
      </section>

      <Rodape
        lead={lead}
        cidade={cidade}
        fundo={noite ? "#0a0908" : t.tinta}
        cor="#ffffff"
        suave="#ffffffa6"
        acento={ouroNoEscuro}
        nav={["Início", hospedagem ? "Quartos" : "Categorias", "Sobre", "Contato"]}
        linha="#ffffff1f"
        marca={<span className="block text-left">{marca("#ffffff", ouroNoEscuro)}</span>}
      />
    </div>
  );
}
