import { useMemo, useState } from "react";
import { MessageCircle, RotateCcw } from "lucide-react";
import { BlockButton, cardSurface, fieldClass } from "@/components/ui/app-dashboard-shell-utils/app-block-kit";
import { cn } from "@/lib/utils";
import { ENVIOS, cidadeDe, dataEnvio, ramoDe, statusDe, type Envio, type Lead } from "./leads";

const ENVIO_NOME: Record<Envio, string> = {
  site: "Prévia do site",
  placa: "Placa de avaliação",
  agenda: "Sistema de horário",
  dono: "Mensagem pro dono",
};

const dia = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" })
    : "";

/** Lojas em "Mais pra frente": fora da tela inicial, com a memória da conversa para quando for falar de novo. */
export function MaisPraFrente({
  leads,
  onAbrir,
  onVoltar,
}: {
  leads: Lead[];
  onAbrir: (lead: Lead) => void;
  /** Volta a loja para "Respondeu": ela reaparece em "Precisam de retorno". */
  onVoltar: (lead: Lead) => void;
}) {
  const [busca, setBusca] = useState("");
  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return leads
      .filter((l) => statusDe(l) === "depois")
      .filter((l) => !q || [l.nome, l.tipo, ramoDe(l).nome, cidadeDe(l)].some((c) => c?.toLowerCase().includes(q)))
      .sort((a, b) => (b.atualizado ?? "").localeCompare(a.atualizado ?? ""));
  }, [leads, busca]);

  return (
    <section className="flex flex-col gap-3" data-mais-pra-frente>
      <p className="text-[13px] leading-relaxed text-[color:var(--bjork-text-muted)]">
        Quem por enquanto não quer. Não aparece na tela inicial; quando for falar de novo, está tudo aqui.
      </p>
      <label className="relative">
        <span className="sr-only">Buscar em Mais pra frente</span>
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nome, nicho ou cidade"
          className={cn(fieldClass, "h-9 text-[13px]")}
        />
      </label>
      {!lista.length && (
        <p className={cn(cardSurface, "p-4 text-[13px] text-[color:var(--bjork-text-muted)]")}>
          {busca ? "Nenhuma loja com esse nome aqui." : "Nenhuma loja guardada pra mais pra frente."}
        </p>
      )}
      <ul className="flex flex-col gap-2.5">
        {lista.map((lead) => {
          const enviados = ENVIOS.map((e) => [ENVIO_NOME[e], dataEnvio(lead, e)] as const)
            .concat(lead.divulgacaoEm ? [["Divulgação", lead.divulgacaoEm] as const] : [])
            .filter(([, d]) => d);
          const historico = [...(lead.historico ?? [])].reverse();
          const obsRepetida = !lead.obs || historico.some((h) => h.texto.includes(lead.obs!.slice(0, 40)));
          return (
            <li key={lead.id} className={cn(cardSurface, "flex flex-col gap-2.5 p-3.5")} data-guardado={lead.id}>
              <div className="flex flex-wrap items-start gap-2">
                <button type="button" onClick={() => onAbrir(lead)} className="min-w-0 flex-1 cursor-pointer text-left">
                  <span className="block text-[15px] font-semibold leading-snug">{lead.nome}</span>
                  <span className="block text-[12.5px] text-[color:var(--bjork-text-muted)]">
                    {ramoDe(lead).nome}
                    {lead.tipo && lead.tipo !== ramoDe(lead).nome ? ` (${lead.tipo})` : ""} · {cidadeDe(lead)}
                    {lead.dono?.nome ? ` · dono: ${lead.dono.nome}` : ""}
                  </span>
                </button>
                <div className="flex gap-1.5">
                  <BlockButton variant="secondary" size="sm" onClick={() => onAbrir(lead)}>
                    <MessageCircle aria-hidden="true" />
                    Abrir ficha
                  </BlockButton>
                  <BlockButton variant="ghost" size="sm" onClick={() => onVoltar(lead)}>
                    <RotateCcw aria-hidden="true" />
                    Voltar a falar
                  </BlockButton>
                </div>
              </div>

              {(enviados.length > 0 || lead.respostaEm) && (
                <p className="text-[12.5px] leading-relaxed">
                  <span className="font-medium">Você mandou: </span>
                  {enviados.length
                    ? enviados.map(([nome, d]) => `${nome} (${dia(d)})`).join(", ")
                    : "sem registro"}
                  {lead.respostaEm ? `. Respondeu em ${dia(lead.respostaEm)}.` : "."}
                </p>
              )}

              {historico.length > 0 && (
                <ol className="flex flex-col gap-1.5 border-l-2 border-[color:var(--bjork-border)] pl-3">
                  {historico.map((h, i) => (
                    <li key={`${h.em}-${i}`} className="text-[13px] leading-relaxed">
                      <span className="mr-1.5 font-mono text-[11.5px] tabular-nums text-[color:var(--bjork-text-muted)]">
                        {dia(h.em)}
                      </span>
                      {h.texto}
                    </li>
                  ))}
                </ol>
              )}
              {!obsRepetida && <p className="text-[13px] leading-relaxed">{lead.obs}</p>}
              {!historico.length && !lead.obs && (
                <p className="text-[12.5px] text-[color:var(--bjork-text-muted)]">Sem anotação da conversa.</p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
