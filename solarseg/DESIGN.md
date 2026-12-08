# Design — SolarSeg

Registro do sistema visual como foi construído (`assets/css/styles.css`).

## Direção

Visual do site atual da SolarSeg (print enviado): areia, azul-petróleo e ciano,
títulos serifados com palavras em itálico, rótulos pequenos em caixa alta espaçada,
cartões quase retos e fotos reais de instaladores. Movimento inspirado na referência
Windore: entrada orquestrada, títulos que sobem de dentro de uma máscara, processo
em trilho horizontal preso à rolagem e carrossel de avaliações com setas redondas.

## Cores (`:root`)

| Token | Hex | Uso |
|---|---|---|
| `--sand` | `#F4EFE6` | Fundo da página |
| `--sand-2` | `#EBE2D3` | Seção "Sobre" e faixas |
| `--peach` | `#F2E4D1` | Detalhes quentes |
| `--card` / `--white` | `#FBF8F2` / `#FFFDF9` | Cartões e texto sobre escuro |
| `--petrol` | `#1E4E5C` | Cor da marca, títulos, cartões escuros |
| `--petrol-d` / `--petrol-dd` | `#133A45` / `#0D2830` | Processo, chamada final, texto dos botões ciano |
| `--cyan` | `#38B6E8` | Botão principal (texto petróleo-escuro, contraste AA) |
| `--cyan-l` | `#6CCBF0` | Itálico de destaque, só sobre fundo escuro |
| `--ink` / `--muted` | `#1C1A17` / `#655F56` | Texto sobre claro |
| `--foot` | `#1A1612` | Rodapé |

## Tipografia

- Títulos: Cormorant Garamond 500/600, itálico nas palavras de destaque.
- Texto e botões: Manrope 300–600.
- Rótulos: Manrope 600, 11–12px, caixa alta, `letter-spacing` 0.18em.

## Forma

Cantos de 2px, divisórias de 1px, sombras quase nulas, contêiner de 1240px.
Grão sutil sobre a página inteira (`body::after`).

## Movimento

- Curva única `cubic-bezier(.22,1,.36,1)`.
- Entrada do topo: foto 1.08→1, menu desce, linhas do título sobem da máscara, fatos aparecem e "5,0" conta de 0,0.
- Rolagem: seções sobem e aparecem uma vez; cartões em cascata (90ms); títulos palavra por palavra (65ms).
- Processo: seção alta + `position: sticky` + `translateX` pelo progresso; no celular vira deslize lateral com snap.
- Parallax leve (até 40px) só no computador.
- `prefers-reduced-motion`: tudo visível de saída, sem parallax nem trilho preso.
