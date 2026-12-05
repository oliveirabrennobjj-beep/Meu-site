# Design — Hotel Patropi

Registro do sistema visual como foi construído (`assets/css/styles.css`).

## Direção

Hotel de interior com cara de pousada de designer: fotos reais grandes, serifa clássica,
linhas de 1px e muito ar. Paleta tirada do próprio hotel: verde-folha do jardim, telha
dos telhados, areia das paredes e madeira das pérgolas. Nada de pílulas, sombras de
cartão, círculos coloridos atrás de ícone ou estrelas decorativas.

## Cores (`:root`)

| Token | Hex | Uso |
|---|---|---|
| `--areia` / `--areia-2` / `--papel` | `#F2EBDD` / `#E9DFCC` / `#FBF7EF` | Fundos das seções claras |
| `--tinta` / `--tinta-2` | `#1E2620` / `#4B544D` | Texto |
| `--madeira` | `#6E4B32` | Rótulos pequenos em caixa alta |
| `--mata` / `--mata-2` | `#24402F` / `#2E5140` | Botão principal, placa de distâncias, números |
| `--mata-escura` | `#15241B` | Barra do topo, churrascaria, rodapé, menu do celular |
| `--telha` / `--telha-2` | `#A44A29` / `#8A3D20` | Botão "Reservar pelo WhatsApp", links "Consultar valor" |
| `--telha-clara` | `#DE9670` | Detalhes sobre fundo escuro |
| `--creme` | `#F1E8D8` | Texto sobre verde |

## Tipografia

- Títulos: **Cormorant Garamond** 500/600, números alinhados (`lining-nums`) para "BR-101" e "Km 206".
  Uma palavra de destaque por título em itálico 500 (`<em>`), na cor madeira (creme sobre fundo escuro).
- Texto: **Jost** 400/500, 17px, entrelinha 1.65.
- Rótulos: Jost 500 em caixa alta, 11–12px, espaçamento 0.2em.
- Fontes servidas do próprio site (`assets/fonts/`, WOFF2).

## Componentes

- Botões retangulares finos, caixa alta, com seta; raio de 2px.
- Quartos em abas sublinhadas (linha telha que desliza), itens com ícones de traço fino.
- Reserva: calendário de dois meses (faixa areia entre entrada e saída, dias passados riscados)
  e resumo escuro ao lado (datas, adultos, crianças, quarto, botão telha). Monta a mensagem do WhatsApp.
- Faixa "Ainda em dúvida?" em telha escura com formulário de linha (nome, assunto, mensagem).
- Placa de distâncias com cada lugar levando à rota no Google Maps.
- Comodidades: grade de 8 células com borda de 1px e ícones de traço fino.
- Placa de distâncias no estilo das placas verdes da rodovia (borda interna clara).
- "Km 206" em tipo gigante como abertura da seção Como chegar.
- Etiquetas tracejadas "a confirmar" (só com `previa: true`).
- Ícones SVG próprios em sprite no topo do `index.html`.

## Movimento

Topo com entrada guiada pela rolagem (referência: hero "Aurelia Hospitality", corredor → porta → quarto):
a seção fica presa na tela por cerca de 4 alturas de tela e a rolagem move a câmera pela fachada,
pela entrada e para dentro do quarto, com escurecimento rápido entre as fotos, frases grandes
em serifa no caminho, linha de progresso com os capítulos (Chegada, Entrada, Quarto) e marcações
no quarto. Fotos com tratamento mais escuro e quente só nesse trecho.

Nas seções (referência: site "Lotus Paris"): fotos com zoom de saída e parallax leve ligados à rolagem,
títulos que sobem palavra por palavra, itens de lista em sequência, churrascaria que se abre
das laterais para a largura toda ao entrar, e colagem desencontrada no mosaico do restaurante.

Referências "Aspire Resort" e "Embassy Madrid" (TikTok): reserva por quarto pelo WhatsApp, calendário
de reserva direta, abas de quartos, itálico nos títulos, números que contam ao aparecer e perguntas
frequentes que abrem suave.

Cabeçalho transparente que fica sólido ao rolar; fade suave das seções ao entrar na tela;
zoom leve na foto ao passar o mouse. Tudo desliga com `prefers-reduced-motion`.

## Pontos de quebra

1080px (menu vira botão), 900px (colunas viram uma), 720px (some a barra do topo).
