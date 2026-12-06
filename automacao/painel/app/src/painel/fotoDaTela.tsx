import { useState } from "react";
import { toCanvas } from "html-to-image";
import { Check, Copy, Download, Loader2, MessageCircle, Share2, X } from "lucide-react";

// "Mandar foto": um print do que está na tela (como o recorte que o Brenno fazia na mão),
// do tamanho de uma tela de celular, e não a página inteira. Sem fetch: a página do artifact pode
// bloquear, e foto gigante estoura a memória do celular.

/** Altura máxima da foto, em larguras (tela de celular em pé). */
const PROPORCAO = 2.1;
const QUALIDADE = 0.9;
/** Nitidez: a densidade da tela do celular (2 a 3). */
const densidade = () => Math.min(3, Math.max(2, window.devicePixelRatio || 2));
/**
 * O clone leva o estilo calculado da página. Com tela mais larga que a página, a margem automática
 * vira margem fixa e empurra tudo pro lado (a foto saía torta, com a sombra à esquerda).
 */
const SEM_MARGEM = { margin: "0", boxShadow: "none" };

export type Foto = { url: string; jpeg: Blob; canvas: HTMLCanvasElement };
type Downloads = { save: (r: { filename: string; data: Blob }) => Promise<unknown> };

export const blobDe = (canvas: HTMLCanvasElement, tipo: string, url?: string) =>
  new Promise<Blob>((ok) =>
    canvas.toBlob((b) => {
      if (b) return ok(b);
      // Sem toBlob: monta o arquivo a partir do próprio texto da foto.
      const [, base64] = (url ?? canvas.toDataURL(tipo, QUALIDADE)).split(",");
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      ok(new Blob([bytes], { type: tipo }));
    }, tipo, QUALIDADE),
  );

/** JPEG codificado uma vez só (antes era toDataURL e depois toBlob de novo: o dobro do tempo). */
async function fotoDoCanvas(canvas: HTMLCanvasElement): Promise<Foto> {
  const jpeg = await blobDe(canvas, "image/jpeg");
  return { url: URL.createObjectURL(jpeg), jpeg, canvas };
}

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
  const pr = densidade();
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
    style: { ...SEM_MARGEM, height: `${Math.round(caixa.height)}px`, marginTop: `-${topo}px` },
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
        style: SEM_MARGEM,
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
  return fotoDoCanvas(canvas);
}

/** Teto de pixels da foto: o iPhone não desenha canvas maior que ~16,7 milhões de pixels. */
const MAX_PIXELS = 16_000_000;

/**
 * Foto da página inteira na versão de computador (`largura` px), do topo ao rodapé, como os prints
 * de site do Pinterest. Em 1x: o WhatsApp reduz a foto pra no máximo 4096 px no lado maior, e a
 * página passa disso; mais nitidez aqui só deixava a foto lenta pra sair.
 */
export async function fotoDaPagina(
  conteudo: HTMLElement,
  { largura, fundo, fontEmbedCSS }: { largura: number; fundo: string; fontEmbedCSS: string },
): Promise<Foto> {
  await Promise.all([...conteudo.querySelectorAll("img")].map((img) => img.decode().catch(() => undefined)));
  await document.fonts.ready;
  const alto = conteudo.offsetHeight;
  const pixelRatio = Math.min(1, Math.floor(Math.sqrt(MAX_PIXELS / (largura * alto)) * 100) / 100);
  const canvas = await toCanvas(conteudo, {
    width: largura,
    height: alto,
    pixelRatio,
    backgroundColor: fundo,
    fontEmbedCSS,
    filter: semFlutuante,
    style: { ...SEM_MARGEM, transform: "none", width: `${largura}px`, height: `${alto}px` },
  });
  return fotoDoCanvas(canvas);
}

/** Salva a foto pelo "downloads" do painel. Devolve o aviso pra mostrar (vazio quando o Brenno recusou). */
export async function salvarFoto(jpeg: Blob, nomeArquivo: string): Promise<{ ok: boolean; aviso: string }> {
  try {
    const downloads = (await window.claude?.use?.("downloads").catch(() => null)) as Downloads | null;
    if (!downloads) return { ok: false, aviso: "Aqui não dá pra baixar. Use Mandar foto e segure a imagem." };
    await downloads.save({ filename: nomeArquivo, data: jpeg });
    return { ok: true, aviso: "Foto salva. Abra o WhatsApp, toque no clipe e escolha a foto na Galeria." };
  } catch (e) {
    const code = (e as { code?: string })?.code;
    if (code === "declined") return { ok: false, aviso: "" };
    return { ok: false, aviso: code === "rate_limited" ? "Espere um instante e toque de novo." : "Não deu pra baixar. Use Mandar foto e segure a imagem." };
  }
}

/**
 * Copia a foto que ainda vai ser gerada. A cópia começa no próprio toque (o celular só deixa copiar
 * logo depois do toque) e a imagem entra quando ficar pronta.
 */
export async function copiarFoto(gerar: () => Promise<Foto>): Promise<string> {
  if (typeof navigator.clipboard?.write !== "function" || typeof ClipboardItem === "undefined") {
    return "Aqui não dá pra copiar. Use Baixar prévia.";
  }
  try {
    const png = gerar().then((f) => blobDe(f.canvas, "image/png"));
    await comPrazo(navigator.clipboard.write([new ClipboardItem({ "image/png": png })]), 60000);
    return "Imagem copiada. No WhatsApp, segure no campo da mensagem e toque em Colar.";
  } catch {
    return "Não deu pra copiar aqui. Use Baixar prévia.";
  }
}

/** Foto de um bloco inteiro e curto (a cena do sistema: notebook e celular). */
export async function fotoInteira(el: HTMLElement, { fundo, fontEmbedCSS }: { fundo: string; fontEmbedCSS: string }): Promise<Foto> {
  await document.fonts.ready;
  const canvas = await toCanvas(el, { pixelRatio: Math.max(2.5, densidade()), backgroundColor: fundo, fontEmbedCSS, style: SEM_MARGEM });
  return fotoDoCanvas(canvas);
}

const comPrazo = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, nao) => window.setTimeout(() => nao(new Error("demorou")), ms))]);

const motivo = (e: unknown) => {
  const m = e instanceof Error ? e.message : e instanceof Event ? `imagem que não carregou (${e.type})` : String(e);
  return m.length > 70 ? `${m.slice(0, 70)}…` : m;
};

/** Estado do botão "Mandar foto": gera o print e abre a tela da foto (com Baixar, Copiar e WhatsApp). */
export function useMandarFoto(avisar: (s: string) => void) {
  const [gerando, setGerando] = useState(false);
  const [foto, setFoto] = useState<Foto | null>(null);
  async function mandar(gerar: () => Promise<Foto>) {
    if (gerando) return;
    setGerando(true);
    try {
      setFoto(await gerar());
    } catch (e) {
      avisar(`Não consegui gerar a foto: ${motivo(e)}. Tire um print da tela e mande.`);
    } finally {
      setGerando(false);
    }
  }
  return { gerando, foto, mandar, fecharFoto: () => setFoto(null) };
}

const botao =
  "inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-[14.5px] font-semibold disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-[color:var(--bjork-accent)]";

/**
 * Tela com a foto pronta. Vai só a foto, sem texto: "Baixar foto" salva no celular, "Copiar foto" deixa
 * pronta pra colar, e o WhatsApp abre a conversa da loja vazia. Onde o celular tem o compartilhar
 * com arquivo, "Enviar foto" manda direto.
 */
export function TelaDaFoto({
  foto,
  nomeArquivo,
  alt,
  numero,
  rotuloVoltar,
  onVoltar,
}: {
  foto: Foto;
  nomeArquivo: string;
  alt: string;
  /** WhatsApp da conversa (o link abre sem texto). */
  numero: string;
  rotuloVoltar: string;
  onVoltar: () => void;
}) {
  const [feito, setFeito] = useState<"" | "salva" | "copiada">("");
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const arquivo = new File([foto.jpeg], nomeArquivo, { type: "image/jpeg" });
  const podeEnviar = typeof navigator.canShare === "function" && navigator.canShare({ files: [arquivo] });
  const podeCopiar = typeof navigator.clipboard?.write === "function" && typeof ClipboardItem !== "undefined";
  const conversa = `https://wa.me/${numero.replace(/\D/g, "")}`;

  async function enviar() {
    setAviso("");
    try {
      await navigator.share({ files: [arquivo] });
    } catch (e) {
      if ((e as DOMException)?.name !== "AbortError") setAviso("O compartilhar não abriu. Use Baixar foto.");
    }
  }
  async function baixar() {
    if (ocupado) return;
    setOcupado(true);
    setAviso("");
    try {
      const downloads = (await window.claude?.use?.("downloads").catch(() => null)) as Downloads | null;
      if (!downloads) {
        setAviso("Aqui não dá pra baixar. Toque e segure a foto e escolha Baixar imagem.");
        return;
      }
      await downloads.save({ filename: nomeArquivo, data: foto.jpeg });
      setFeito("salva");
    } catch (e) {
      const code = (e as { code?: string })?.code;
      if (code !== "declined") {
        setAviso(code === "rate_limited" ? "Espere um instante e toque de novo." : "Não deu pra baixar. Toque e segure a foto e escolha Baixar imagem.");
      }
    } finally {
      setOcupado(false);
    }
  }
  async function copiar() {
    setAviso("");
    try {
      // A foto entra como promessa: o celular só deixa copiar logo depois do toque.
      await comPrazo(navigator.clipboard.write([new ClipboardItem({ "image/png": blobDe(foto.canvas, "image/png") })]), 4000);
      setFeito("copiada");
    } catch {
      setAviso("Não deu pra copiar aqui. Use Baixar foto.");
    }
  }

  const instrucao =
    feito === "salva"
      ? "Foto salva. Abra o WhatsApp, toque no clipe e escolha a foto na Galeria."
      : feito === "copiada"
        ? "Foto copiada. No WhatsApp, segure no campo da mensagem e toque em Colar."
        : "Vai só a foto, sem texto. Baixe ou copie e mande na conversa da loja.";

  return (
    <div className="absolute inset-0 z-10 flex flex-col bg-[var(--bjork-bg)] text-[color:var(--bjork-text)]">
      <div className="flex shrink-0 items-center gap-2.5 border-b border-[color:var(--bjork-border)] px-3 py-2.5">
        <button type="button" onClick={onVoltar} aria-label={rotuloVoltar} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-[var(--bjork-surface-active)]">
          <X aria-hidden="true" className="size-5" />
        </button>
        <p className="min-w-0 flex-1 text-[15px] font-semibold">Foto pronta</p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <img src={foto.url} alt={alt} className="mx-auto w-full max-w-[380px] rounded-[12px] shadow-[0_10px_30px_rgba(0,0,0,.35)]" />
      </div>
      <div className="shrink-0 border-t border-[color:var(--bjork-border)] bg-[var(--bjork-panel)] px-3 pb-4 pt-3">
        <p role="status" className="mb-3 text-center text-[13px] leading-snug text-[color:var(--bjork-text-muted)]">
          {aviso || instrucao}
        </p>
        {podeEnviar && (
          <button type="button" onClick={enviar} className={`${botao} mb-2 w-full bjork-fill text-[color:var(--blk-accent-fill-ink)]`}>
            <Share2 aria-hidden="true" className="size-[18px]" /> Enviar foto
          </button>
        )}
        <div className={`grid gap-2 ${podeCopiar ? "grid-cols-2" : "grid-cols-1"}`}>
          <button
            type="button"
            onClick={baixar}
            disabled={ocupado}
            className={`${botao} ${podeEnviar ? "border border-[color:var(--bjork-border-strong)] bg-[var(--bjork-surface)]" : "bjork-fill text-[color:var(--blk-accent-fill-ink)]"}`}
          >
            {ocupado ? <Loader2 aria-hidden="true" className="size-[18px] animate-spin" /> : feito === "salva" ? <Check aria-hidden="true" className="size-[18px]" /> : <Download aria-hidden="true" className="size-[18px]" />}
            {feito === "salva" ? "Foto salva" : "Baixar foto"}
          </button>
          {podeCopiar && (
            <button type="button" onClick={copiar} className={`${botao} border border-[color:var(--bjork-border-strong)] bg-[var(--bjork-surface)]`}>
              {feito === "copiada" ? <Check aria-hidden="true" className="size-[18px]" /> : <Copy aria-hidden="true" className="size-[18px]" />}
              {feito === "copiada" ? "Copiada" : "Copiar foto"}
            </button>
          )}
        </div>
        <a href={conversa} target="_blank" rel="noopener noreferrer" className={`${botao} mt-2 w-full bg-[#25d366] text-white`}>
          <MessageCircle aria-hidden="true" className="size-[18px]" /> Abrir conversa no WhatsApp
        </a>
      </div>
    </div>
  );
}
