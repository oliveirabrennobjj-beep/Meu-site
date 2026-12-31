# Biju Lanches: design

- **Ideia:** aplicativo de lanchonete com cara de pôster. O topo segue a estrutura do app do Burger King (referência do Brenno): banners que passam, fileira de combos e botões no rodapé. Cores, letras e fotos são da Biju.
- **Cores:** preto `#0f0d0b`, cartão `#1b130e`, creme `#fff3dc` nos nomes e `#f8e8c8` no texto. Vermelho `#c4261a` é a única cor de ação. Dourado da logo `#f2a71b` só em preço e nota. Verde só no ponto de "aberto". Banners e trios mantêm as cores próprias. Aprovado em 31/12/2026.
- **Sacola e adicionais:** café `#1c0f06` com contorno cobre, cantos de 14 a 26 px e a logo em cima. A moldura dourada dupla saiu em 31/12/2026.
- **Modo escuro do Samsung Internet:** escurece todo fundo claro e clareia texto escuro, sem opção para o site evitar. Por isso o que está escolhido é marcado por contorno, ícone e visto, nunca só por fundo claro. Ele também apaga letra cinza ou bege: texto pequeno é sempre creme claro ou dourado.
- **Fontes:** Anton em caixa-alta para manchetes e preços; Rubik para o resto: cheia e de canto macio, como as letras da logo. A Barlow fina foi recusada pelo Brenno ("letra apagada").
- **Formas:** todo botão tem canto de 14 a 16 px (`--raio`) e cor cheia ou contorno cobre; nem quadrado, nem pílula (o Brenno recusou os dois). Fotos do mural ficam de canto reto, encostadas. Topo e categorias são chips redondos. Nada de cartão com sombra ou degradê sobre foto. Ação nunca é só texto sublinhado: é botão.
- **Cada seção com um desenho próprio:** banners coloridos, trios em cartão de duas cores, boxes com a lista do que vem, a loja em vermelho com o 5,0 do Google gigante, prova em papel claro com a placa e o 4.318 gigante, cardápio em lista com a foto de cada item ao lado do nome e do preço, mural desalinhado.
- **Sem vazio:** todo bloco fecha de borda a borda (mural em mosaico, foto por categoria, letreiro de preços).
- **Lanche:** o "+" abre uma tela rápida com adicionais em grupos, quantidade e o total no botão. Bebida e porção vão direto para a sacola.
- **Fim do pedido:** a notinha sai linha por linha; a barra "Pedir no WhatsApp" fica sempre à vista. Animação adaptada do Receipt Printer de @emiralbayrak038 (21st.dev).
- **Modo escuro do navegador:** `color-scheme: dark` declarado, para o celular não repintar as cores.
- **Textura:** grão de papel discreto (`grao.webp`).
- **Movimento:** abertura com a logo sobre laranja, que abre ao meio, uma vez por visita. Os banners passam sozinhos a cada 4,5 s e param no toque, com o mouse em cima, fora da tela ou com janela aberta. Tudo desligado com movimento reduzido.
- **Celular fraco:** a rolagem dos banners é a do próprio navegador, sem biblioteca; o letreiro para quando não aparece e a rolagem só mexe na página quando a categoria muda. `content-visibility` nas linhas do cardápio foi medido e piorou a rolagem: não usar.
- **"Cardápio" no topo, nunca "menu":** em lanchonete, menu é comida. O botão leva direto para os lanches. A nota do Google é um selo embaixo dos banners e, com os outros números, uma faixa depois dos trios; os dois descem até "a loja", no fim da página. História sozinha não ganha botão.
- **Cardápio:** foto quadrada, lanche inteiro no mesmo fundo marrom, cada item no seu cartão, "+" vermelho redondo. Esgotados juntos no fim da categoria, pequenos e apagados.
- **WhatsApp:** barra creme com a logo. O creme é imagem, porque o Samsung Internet escurece fundo claro feito em cor.
- **Toque:** sem o azul do Android, sem marcar texto e sem menu de copiar; o botão escurece de leve.
