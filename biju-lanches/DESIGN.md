# Biju Lanches: design

- **Ideia:** pôster de lanchonete, não cardápio de aplicativo. A manchete e a foto recortada são a página.
- **Cores:** preto `#0f0d0b`, carvão `#1a1714`, creme `#f4e8d3`, texto de apoio `#f8e8c8` (creme da logo), dourado da logo `#f2a71b` em ação, preço e destaque, verde `#0f7a43` só no WhatsApp. O carrossel muda o fundo inteiro a cada lanche.
- **Sacola e adicionais com as cores da logo:** dourado claro `#f6c65a`, cobre `#8f5e25` e café `#1c0f06`. Os dados do pedido ficam em uma moldura dourada de linha dupla, com a logo em cima e a estrela da logo como divisória. Cantos de 14 a 26 px. Pedido expresso do Brenno.
- **Modo escuro do Samsung Internet:** escurece todo fundo claro e clareia texto escuro, sem opção para o site evitar. Por isso o que está escolhido é marcado por contorno, ícone e visto, nunca só por fundo claro. Ele também apaga letra cinza ou bege: texto pequeno é sempre creme claro ou dourado.
- **Fontes:** Anton em caixa-alta para manchetes e preços; Rubik para o resto: cheia e de canto macio, como as letras da logo. A Barlow fina foi recusada pelo Brenno ("letra apagada").
- **Formas:** todo botão tem canto de 14 a 16 px (`--raio`) e contorno dourado ou cobre; nem quadrado, nem pílula (o Brenno recusou os dois). Fotos do cardápio e do mural ficam de canto reto, encostadas. Topo e categorias são chips redondos. Nada de cartão com sombra ou degradê sobre foto. Ação nunca é só texto sublinhado: é botão.
- **Cada seção com um desenho próprio:** capa em pôster, carrossel de tela cheia, prova em papel claro com a placa e o 4,7 gigante, cardápio em lista (trios são uma categoria, sem seção repetida) com a foto de cada item ao lado do nome e do preço, mural desalinhado.
- **Sem vazio:** todo bloco fecha de borda a borda (mural em mosaico, foto por categoria, letreiro de preços).
- **Lanche:** o "+" abre uma tela rápida com adicionais em grupos, quantidade e o total no botão. Bebida e porção vão direto para a sacola.
- **Fim do pedido:** a notinha sai linha por linha; "Enviar no WhatsApp" fica sempre à vista. Animação adaptada do Receipt Printer de @emiralbayrak038 (21st.dev).
- **Modo escuro do navegador:** `color-scheme: dark` declarado, para o celular não repintar as cores.
- **Textura:** grão de papel discreto (`grao.webp`).
- **Movimento:** abertura com a logo sobre laranja, que abre ao meio, uma vez por visita, manchete subindo linha a linha, troca de lanche deslizando. Tudo desligado com movimento reduzido.
