import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { MessageCircle } from "lucide-react";
import { FONTES_NA_TELA, TEXTO, temaDe } from "./painel/Demonstracao";
import { ramoDe, subnichoDe } from "./painel/leads";
import { Previa } from "./painel/previas/modelo";
import { WHATSAPP_BN, lojaDoLink } from "./painel/previaLink";
import "./index.css";

// Página pública da prévia (GitHub Pages, pasta previa/): o cliente abre o link que o Brenno
// mandou no WhatsApp e vê o site da própria loja. Os botões só explicam o que fariam.

function PreviaPublica() {
  const loja = lojaDoLink(window.location.search);
  const [fotoReal, setFotoReal] = useState(true);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    if (loja) document.title = `Prévia do site · ${loja.lead.nome}`;
  }, [loja?.lead.nome]);
  useEffect(() => {
    if (!aviso) return;
    const timer = window.setTimeout(() => setAviso(""), 3200);
    return () => window.clearTimeout(timer);
  }, [aviso]);

  if (!loja) {
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center" style={{ background: "#0e0907", color: "#f7eee8" }}>
        <p className="max-w-[30ch] text-[16px] leading-relaxed">Esse link de prévia veio incompleto. Peça um novo pelo WhatsApp.</p>
      </main>
    );
  }

  const { lead, cidade, rotulo } = loja;
  const t = temaDe(lead);
  const capa = lead.foto && fotoReal ? `${lead.foto}=w1200-h1500-k-no` : `img/demo/${t.foto}-1.webp`;
  const demo = (oque: string) => () => setAviso(`No site de verdade, ${oque}`);
  const quero = `https://wa.me/${WHATSAPP_BN}?text=${encodeURIComponent(`Oi, Brenno! Vi a prévia do site pra ${lead.nome} e quero saber mais.`)}`;

  return (
    <div className="min-h-dvh" style={{ background: "#0e0907" }}>
      <header className="sticky top-0 z-20 flex items-center gap-3 px-4 py-2.5" style={{ background: "#0a0705f2", color: "#f7eee8", borderBottom: "1px solid #2b201a" }}>
        <p className="min-w-0 flex-1 text-[12.5px] leading-snug">
          <span className="block truncate font-semibold">Prévia do site · {lead.nome}</span>
          <span className="block" style={{ color: "#f7eee899" }}>Feita pela BN Digital</span>
        </p>
        <a href={quero} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold" style={{ background: "#ff6a1f", color: "#1a0d05" }}>
          <MessageCircle aria-hidden="true" className="size-4" /> Quero o meu
        </a>
      </header>

      <article
        className="relative mx-auto w-full max-w-[460px] overflow-hidden"
        style={{ background: t.fundo, color: t.tinta, fontFamily: `"${TEXTO}", "Roboto", system-ui, sans-serif` }}
      >
        <style>{FONTES_NA_TELA}</style>
        <Previa
          lead={lead}
          t={t}
          ramo={ramoDe(lead).id}
          sub={subnichoDe(lead)}
          capa={capa}
          onCapaErro={() => setFotoReal(false)}
          ramoNome={rotulo}
          cidade={cidade}
          demo={demo}
        />
        <button
          type="button"
          onClick={demo(`este botão abre o WhatsApp da ${lead.nome}.`)}
          aria-label="Botão do WhatsApp"
          className="sticky bottom-4 left-full z-10 -mt-14 mb-4 mr-4 grid size-14 cursor-pointer place-items-center rounded-full shadow-[0_10px_24px_rgba(0,0,0,.35)]"
          style={{ background: "#25d366", color: "#ffffff" }}
        >
          <MessageCircle aria-hidden="true" className="size-7" />
        </button>
      </article>

      <section className="mx-auto max-w-[460px] px-6 pb-14 pt-10" style={{ color: "#f7eee8" }}>
        <h2 className="text-[24px] font-bold leading-tight">Gostou da prévia?</h2>
        <p className="mt-3 text-[15px] leading-relaxed" style={{ color: "#f7eee8b3" }}>
          Com as fotos, os produtos e os horários de vocês, ele fica pronto pra usar, com pedido pelo WhatsApp.
        </p>
        <a href={quero} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-[15px] font-semibold" style={{ background: "#25d366", color: "#ffffff" }}>
          <MessageCircle aria-hidden="true" className="size-5" /> Falar com o Brenno
        </a>
      </section>

      {aviso && (
        <p role="status" className="fixed bottom-6 left-1/2 z-30 max-w-[88%] -translate-x-1/2 rounded-[12px] px-4 py-2.5 text-center text-[13.5px] font-medium" style={{ background: "#16100d", color: "#f7eee8", border: "1px solid #3f2f25" }}>
          {aviso}
        </p>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<PreviaPublica />);
