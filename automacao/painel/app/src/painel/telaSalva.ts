// O painel lembra a tela aberta por 30 minutos: se o Brenno sair do app sem querer, ao voltar a
// ficha da loja abre de novo, com a mensagem escolhida e a prévia ou o sistema que estavam abertos.
// Fica só neste celular (localStorage); fechar a ficha de propósito apaga.

const CHAVE = "painel.tela";
const VALE = 30 * 60 * 1000;

export type Tela = {
  fichaId: string;
  oferta?: string;
  demo?: boolean;
  sistema?: boolean;
  aoVivo?: boolean;
  /** Última vez que a tela foi usada (ms). */
  em: number;
};

function ler(): Tela | null {
  try {
    const t = JSON.parse(localStorage.getItem(CHAVE) ?? "null") as Tela | null;
    return t && typeof t.fichaId === "string" && typeof t.em === "number" ? t : null;
  } catch {
    return null;
  }
}

/** A tela guardada, se foi usada nos últimos 30 minutos. */
export function telaGuardada(agora = Date.now()): Tela | null {
  const t = ler();
  return t && agora - t.em <= VALE ? t : null;
}

/** O que estava aberto na ficha desta loja (null se a tela guardada é de outra). */
export function telaDa(id: string) {
  const t = telaGuardada();
  return t?.fichaId === id ? t : null;
}

/** Guarda (ou só renova o horário, sem nada) o que está aberto na ficha. */
export function guardarTela(parcial: Partial<Omit<Tela, "em">>) {
  try {
    const antes = ler();
    const fichaId = parcial.fichaId ?? antes?.fichaId;
    if (!fichaId) return;
    const base = antes?.fichaId === fichaId ? antes : { fichaId };
    localStorage.setItem(CHAVE, JSON.stringify({ ...base, ...parcial, fichaId, em: Date.now() }));
  } catch {
    /* sem armazenamento: o painel só não lembra a tela */
  }
}

export function esquecerTela() {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    /* nada a apagar */
  }
}
