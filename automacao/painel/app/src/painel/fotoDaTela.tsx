import { useState } from "react";
import { toCanvas } from "html-to-image";
import { MessageCircle, X } from "lucide-react";

// "Mandar foto": um print do que está na tela (como o recorte que o Brenno fazia na mão),
// do tamanho de uma tela de celular, e não a página inteira. Sem fetch: a página do artifact pode
// bloquear, e foto gigante estoura a memória do celular.

/** Altura máxima da foto, em larguras (tela de celular em pé). */
const PROPORCAO = 2.1;
const QUALIDADE = 0.9;

export type Foto = { url: string; jpeg: Blob; canvas: HTMLCanvasElement };
export type FotoNaTela = { url: string; salva: boolean; copiada: boolean };
type Downloads = { save: (r: { filename: string; data: Blob }) => Promise<unknown> };

const blobDe = (canvas: HTMLCanvasElement, tipo: string, url?: string) =>
  new Promise<Blob>((ok) =>
    canvas.toBlob((b) => {
      if (b) return ok(b);
      // Sem toBlob: monta o arquivo a partir do próprio texto da foto.
      const [, base64] = (url ?? canvas.toDataURL(tipo, QUALIDADE)).split(",");
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      ok(new Blob([bytes], { type: tipo }));
    }, tipo, QUALIDADE),
  );

const semFlutuante = (no: HTMLElement) => !(no instanceof HTMLElement && no.dataset.foraDaFoto !== undefined);

/**
 * Print do pedaço de `conteudo` que aparece dentro de `rolagem` (no topo, o começo da página),
 * com `emCima` (a barra de abas, por exemplo) colada acima, na mesma largura.
 */
export async function printDaTela({
  conteudo,
  rolagem,
  emCima,
  fundo,
  fontEmbedCSS,
}: {
  conteudo: HTMLElement;
  rolagem: HTMLElement;
  emCima?: HTMLElement | null;
  fundo: string;
  fontEmbedCSS: string;
}): Promise<Foto> {
  await Promise.all([...conteudo.querySelectorAll("img")].map((img) => img.decode().catch(() => undefined)));
  await document.fonts.ready;
  const pr = 2;
  const caixa = conteudo.getBoundingClientRect();
  const janela = rolagem.getBoundingClientRect();
  const largura = Math.round(caixa.width);
  const barra = emCima ? Math.round(emCima.getBoundingClientRect().height) : 0;
  const topo = Math.max(0, Math.round(janela.top - caixa.top));
  const visivel = Math.min(caixa.bottom, janela.bottom) - Math.max(caixa.top, janela.top);
  const alto = Math.max(1, Math.round(Math.min(visivel, largura * PROPORCAO - barra, caixa.height - topo)));

  const tela = await toCanvas(conteudo, {
    width: largura,
    height: alto,
    pixelRatio: pr,
    backgroundColor: fundo,
    fontEmbedCSS,
    filter: semFlutuante,
    // A página inteira continua no tamanho dela; o recorte (largura x alto) mostra só o pedaço visível.
    style: { height: `${Math.round(caixa.height)}px`, marginTop: `-${topo}px` },
  });
  const cima = emCima
    ? await toCanvas(emCima, {
        width: largura,
        height: barra,
        pixelRatio: pr,
        backgroundColor: getComputedStyle(emCima).backgroundColor,
        // Sem isso a biblioteca tenta ler as fontes do Google (bloqueado) e enche o console de erro.
        fontEmbedCSS,
        filter: semFlutuante,
      })
    : null;

  const canvas = document.createElement("canvas");
  canvas.width = tela.width;
  canvas.height = tela.height + (cima?.height ?? 0);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("sem canvas");
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (cima) ctx.drawImage(cima, 0, 0, canvas.width, cima.height);
  ctx.drawImage(tela, 0, cima?.height ?? 0);
  const url = canvas.toDataURL("image/jpeg", QUALIDADE);
  return { url, jpeg: await blobDe(canvas, "image/jpeg", url), canvas };
}

/** Foto de um bloco inteiro e curto (a cena do sistema: notebook e celular). */
export async function fotoInteira(el: HTMLElement, { fundo, fontEmbedCSS }: { fundo: string; fontEmbedCSS: string }): Promise<Foto> {
  await document.fonts.ready;
  const canvas = await toCanvas(el, { pixelRatio: 2.5, backgroundColor: fundo, fontEmbedCSS });
  const url = canvas.toDataURL("image/jpeg", QUALIDADE);
  return { url, jpeg: await blobDe(canvas, "image/jpeg", url), canvas };
}

const comPrazo = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, nao) => window.setTimeout(() => nao(new Error("demorou")), ms))]);

/**
 * Manda a foto: 1º o compartilhar do celular (foto e texto juntos); 2º copia a foto (é só colar na
 * conversa); 3º salva no celular; 4º mostra a foto para segurar e salvar.
 */
export async function entregarFoto(foto: Foto, nome: string, texto: string): Promise<"compartilhou" | "cancelou" | FotoNaTela> {
  const file = new File([foto.jpeg], nome, { type: "image/jpeg" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: texto });
      return "compartilhou";
    } catch (e) {
      if ((e as DOMException)?.name === "AbortError") return "cancelou";
    }
  }
  if (navigator.clipboard?.write && typeof ClipboardItem !== "undefined") {
    try {
      const png = await blobDe(foto.canvas, "image/png");
      await comPrazo(navigator.clipboard.write([new ClipboardItem({ "image/png": png })]), 3000);
      return { url: foto.url, salva: false, copiada: true };
    } catch {
      /* sem permissão de copiar: tenta salvar */
    }
  }
  const downloads = (await window.claude?.use?.("downloads").catch(() => null)) as Downloads | null;
  if (downloads) {
    try {
      await downloads.save({ filename: nome, data: foto.jpeg });
      return { url: foto.url, salva: true, copiada: false };
    } catch {
      /* recusou ou não deu: mostra a foto para salvar na mão */
    }
  }
  return { url: foto.url, salva: false, copiada: false };
}

const motivo = (e: unknown) => {
  const m = e instanceof Error ? e.message : e instanceof Event ? `imagem que não carregou (${e.type})` : String(e);
  return m.length > 70 ? `${m.slice(0, 70)}…` : m;
};

/** Estado do botão "Mandar foto": gerando, a foto na tela e o aviso de erro com o motivo. */
export function useMandarFoto(nomeArquivo: string, texto: string, avisar: (s: string) => void) {
  const [gerando, setGerando] = useState(false);
  const [foto, setFoto] = useState<FotoNaTela | null>(null);
  async function mandar(gerar: () => Promise<Foto>) {
    if (gerando) return;
    setGerando(true);
    try {
      const r = await entregarFoto(await gerar(), nomeArquivo, texto);
      if (r === "compartilhou") avisar("Escolha o WhatsApp e a conversa da loja.");
      else if (r !== "cancelou") setFoto(r);
    } catch (e) {
      avisar(`Não consegui gerar a foto: ${motivo(e)}. Tire um print da tela e mande.`);
    } finally {
      setGerando(false);
    }
  }
  return { gerando, foto, mandar, fecharFoto: () => setFoto(null) };
}

/** Tela com a foto pronta e o botão do WhatsApp da loja (com o texto). */
export function TelaDaFoto({
  foto,
  alt,
  linkConversa,
  rotuloVoltar,
  onVoltar,
}: {
  foto: FotoNaTela;
  alt: string;
  linkConversa: string;
  rotuloVoltar: string;
  onVoltar: () => void;
}) {
  const instrucao = foto.copiada
    ? "Foto copiada. Toque em WhatsApp, segure no campo da mensagem e toque em Colar."
    : foto.salva
      ? "Foto salva. Toque em WhatsApp e, na conversa, no clipe para escolher a foto."
      : "Toque e segure a foto para salvar. Depois toque em WhatsApp e mande na conversa.";
  return (
    <div className="absolute inset-0 z-10 flex flex-col bg-[var(--bjork-bg)]">
      <div className="flex items-center gap-2.5 border-b border-[color:var(--bjork-border)] px-3 py-2.5 text-[color:var(--bjork-text)]">
        <button type="button" onClick={onVoltar} aria-label={rotuloVoltar} className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--bjork-surface-active)]">
          <X aria-hidden="true" className="size-5" />
        </button>
        <p className="min-w-0 flex-1 text-[13px] leading-snug">{instrucao}</p>
        <a href={linkConversa} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-[#25d366] px-4 text-[13.5px] font-semibold text-white">
          <MessageCircle aria-hidden="true" className="size-4" /> WhatsApp
        </a>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <img src={foto.url} alt={alt} className="mx-auto w-full max-w-[420px] rounded-[12px] shadow-[0_10px_30px_rgba(0,0,0,.35)]" />
      </div>
    </div>
  );
}
