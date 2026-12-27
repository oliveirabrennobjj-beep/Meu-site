/* Tudo que é da loja fica aqui. Mudou preço, nome ou número? Mude só neste arquivo. */
window.SITE = {
  nome: "Biju Lanches",
  // true = botões de WhatsApp mostram um aviso em vez de abrir a conversa (bom para demonstração)
  previa: false,
  whatsapp: "5522999350199",
  mensagem: "Olá, Biju Lanches! Vim pelo site e quero fazer um pedido.",
  // por quantos minutos o pedido fica guardado no celular do cliente depois que ele sai do site
  guardarMinutos: 50,
  // adicionais e preços publicados pela loja no Brendi (27/12/2026), em grupos. Lista vazia = some do site
  maxAdicionais: 10,
  adicionais: [
    { grupo: "Carnes", itens: [
      { id: "bacon", n: "Bacon", p: 3 },
      { id: "carne", n: "Carne de hambúrguer", p: 3 },
      { id: "carne-picanha", n: "Carne de picanha", p: 7 },
      { id: "frango", n: "Frango", p: 3 },
      { id: "presunto", n: "Presunto", p: 3 },
      { id: "linguica", n: "Linguiça", p: 5 },
      { id: "salsicha", n: "Salsicha", p: 3 }
    ] },
    { grupo: "Queijos", itens: [
      { id: "mussarela", n: "Mussarela", p: 3 },
      { id: "cheddar-fatia", n: "Cheddar em fatia", p: 3 },
      { id: "cheddar-creme", n: "Creme de cheddar da casa", p: 3 }
    ] },
    { grupo: "Extras", itens: [
      { id: "ovo", n: "Ovo", p: 3 },
      { id: "ovo-codorna", n: "Ovo de codorna", p: 1 },
      { id: "maionese", n: "Maionese da casa", p: 1 },
      { id: "onion", n: "Onion rings (4 un.)", p: 5 }
    ] }
  ],
  // categorias e itens que a loja vende sem adicional
  semAdicional: ["porcoes", "bebidas", "nhoque", "box-galera", "box-turbinada", "piscininha-de-cheddar-duplo-picanha"],
  // faixa "Quer levar junto?" da sacola, na ordem. O que já está na sacola e o esgotado somem sozinhos
  levaJunto: ["batata-comum-p", "coca-cola-lata", "onion-rings", "guaravita", "batata-turbinada-p", "guara-crac", "batata-g-mussarela", "coca-cola-2-litros", "batata-turbinada-g", "coca-cola-lata-zero", "batata-comum-g", "flexa-guarana-2-litros", "coca-cola-zero-600ml", "coca-cola-zero-2-litros", "coca-cola-600ml"],
  // f = arquivo em assets/img/itens/ (sem .webp) | d = descrição | esgotado: true tira o botão e avisa
  // horário de cada dia: ["abre", "fecha"]. null = não abre. fecha null = a loja ainda não confirmou:
  // o site escreve "a partir das 18:30" e mostra "aberto" até meia-noite.
  // Confirmou? Troque null pela hora, ex.: ["18:30", "23:30"]. Pode passar da meia-noite: ["18:30", "01:00"].
  horario: {
    segunda: null,
    terca: ["18:30", null],
    quarta: ["18:30", null],
    quinta: ["18:30", null],
    sexta: ["18:30", null],
    sabado: ["18:30", null],
    domingo: ["18:30", null]
  },
  // dias em que não vai abrir (feriado, férias), ex.: ["2027-01-01"]
  folgas: [],
  // null = ainda não confirmado com a loja: o site não mostra número. Exemplos: taxa: "R$ 4 a R$ 20", tempo: "30 a 50 min",
  // minimo: "R$ 20", bairros: "Centro, Mataruna e Industrial"
  entrega: { taxa: null, tempo: null, minimo: null, bairros: null },
  // true = aparece a escolha "Entrega" ou "Buscar na loja" na sacola
  retirada: false,
  // capa: 3 linhas da manchete por lanche (até uns 10 toques por linha)
  capa: [
    { f: "x-tudo-picanha", linhas: ["X-Tudo", "na Biju", "tem frango"] },
    { f: "x-tudo-duplo", linhas: ["O X-Tudo", "vezes", "dois"] },
    { f: "x-tudo-de-frango", linhas: ["Frango", "desfiado", "da casa"] },
    { f: "egg-x-bacon-duplo", linhas: ["Bacon em", "dobro", "e ovo"] }
  ],
  destaques: [
    { f: "x-tudo", linhas: ["X-Tudo"], fundo: "#a51c10" },
    { f: "duplo-picanha", linhas: ["Duplo", "Picanha"], fundo: "#1b110b" },
    { f: "box-biju", linhas: ["Box", "Biju"], fundo: "#a8500f" },
    { f: "brioche-fit", linhas: ["Brioche", "Fit"], fundo: "#3d1f12" },
    { f: "picanha-cheddar-bacon", linhas: ["Picanha", "Cheddar", "Bacon"], fundo: "#7c160e" }
  ],
  cardapio: [
    { id: "burguer", foto: true, nome: "Burguer", itens: [
      { f: "x-tudo", n: "X-Tudo", p: 17, d: "Hambúrguer, frango desfiado da casa, ovo, bacon, queijo, presunto, alface e tomate." },
      { f: "x-tudo-duplo", n: "X Tudo Duplo", p: 26, d: "Dois hambúrgueres, frango desfiado em dobro, dois ovos, presunto, queijo, bacon, alface e tomate." },
      { f: "egg-x-bacon-duplo", n: "Egg X Bacon Duplo", p: 24, d: "Dois hambúrgueres, dois ovos, bacon em dobro, queijo, presunto, alface e tomate." },
      { f: "egg-x-burguer-duplo", n: "Egg X Burguer Duplo", p: 22, d: "Duas carnes, dois ovos, presunto e queijo em dobro, alface e tomate." },
      { f: "egg-x-bacon", n: "Egg X Bacon", p: 15, d: "Hambúrguer, ovo, bacon, queijo, presunto, alface e tomate." },
      { f: "x-bacon", n: "X-Bacon", p: 14, d: "Hambúrguer, bacon, queijo, presunto, alface e tomate." },
      { f: "egg-x-burguer", n: "Egg X Burguer", p: 14, d: "Hambúrguer, ovo, queijo, presunto, alface e tomate." },
      { f: "egg-cheddar-burguer", n: "Egg Cheddar Burguer", p: 14, d: "Pão com gergelim, hambúrguer, ovo, salada e creme de cheddar da casa." },
      { f: "x-burguer", n: "X-Burguer", p: 14, d: "Hambúrguer, queijo, presunto, alface e tomate." },
      { f: "egg-burguer", n: "Egg Burguer", p: 12, d: "Hambúrguer, ovo, alface e tomate." },
      { f: "hamburguer", n: "Hambúrguer", p: 8, d: "Carne bovina grelhada, alface e tomate." }
    ] },
    { id: "picanha", foto: true, nome: "X Picanha", itens: [
      { f: "x-tudo-picanha", n: "X-Tudo Picanha", p: 24, d: "Carne de picanha, frango desfiado, ovo, presunto, queijo, bacon, alface e tomate." },
      { f: "duplo-picanha", n: "Duplo Picanha", p: 32, d: "Pão brioche, duas carnes de picanha, quatro fatias de cheddar e bacon fatiado." },
      { f: "piscininha-de-cheddar-duplo-picanha", n: "Piscininha de Cheddar Duplo Picanha", p: 40, d: "Pão brioche, duas carnes de picanha, quatro fatias de cheddar, batata frita, bacon em cubos e cheddar no fundo." },
      { f: "picanha-duplo-cheddar-frango", n: "Picanha Duplo Cheddar Frango", p: 27, d: "Carne de picanha, ovo, cheddar derretido, creme de cheddar, bacon, frango desfiado, alface e tomate." },
      { f: "picanha-cheddar-bacon", n: "Picanha Cheddar Bacon", p: 24, d: "Carne de picanha, duas fatias de cheddar, creme de cheddar da casa, bacon e salada." },
      { f: "egg-x-bacon-picanha", n: "Egg X Bacon Picanha", p: 22, d: "Carne de picanha, ovo, bacon, queijo, presunto, alface e tomate." },
      { f: "egg-x-burguer-picanha", n: "Egg X Burguer Picanha", p: 20, d: "Carne de picanha, ovo, presunto, queijo, alface e tomate." },
      { f: "x-bacon-picanha", n: "X-Bacon Picanha", p: 18, d: "Carne de picanha, bacon, queijo, presunto, alface e tomate." },
      { f: "egg-cheddar-burguer-picanha", n: "Egg Cheddar Burguer Picanha", p: 18, d: "Carne de picanha, ovo, salada e creme de cheddar da casa." },
      { f: "x-burguer-picanha", n: "X-Burguer Picanha", p: 17, d: "Carne de picanha, queijo, presunto, alface e tomate." },
      { f: "egg-burguer-picanha", n: "Egg Burguer Picanha", p: 16, d: "Carne de picanha, ovo na chapa, alface e tomate." },
      { f: "hamburguer-picanha", n: "Hambúrguer Picanha", p: 12, d: "Carne de picanha grelhada, alface e tomate." }
    ] },
    { id: "frango", foto: true, nome: "X Frango", itens: [
      { f: "x-tudo-de-frango", n: "X-Tudo de Frango", p: 18, d: "Frango desfiado, bacon, ovo, presunto, queijo, alface e tomate." },
      { f: "x-tudo-duplo-de-frango", n: "X Tudo Duplo de Frango", p: 26, d: "Frango desfiado em dobro, dois ovos, presunto, queijo, bacon, alface e tomate." },
      { f: "egg-x-burguer-duplo-de-frango", n: "Egg X Burguer Duplo de Frango", p: 22, d: "Duas porções de frango desfiado, dois ovos, presunto e queijo em dobro, alface e tomate." },
      { f: "egg-cheddar-frango", n: "Egg Cheddar Burguer", p: 22, d: "" },
      { f: "galis-cheddar-burguer", n: "Galis Cheddar Burguer", p: 18, d: "Creme de cheddar da casa, frango desfiado, muçarela e salada." },
      { f: "x-frango-bacon", n: "X-Frango Bacon", p: 17, d: "Frango desfiado, bacon, presunto, queijo, alface e tomate." },
      { f: "egg-x-frango", n: "Egg X Frango", p: 16, d: "Frango desfiado, ovo, presunto, queijo, alface e tomate." },
      { f: "x-frango", n: "X-Frango", p: 15, d: "Frango desfiado, presunto, queijo, alface e tomate." },
      { f: "egg-frango", n: "Egg Frango", p: 13, d: "Frango desfiado, ovo, alface e tomate." },
      { f: "galisburguer", n: "Galisburguer", p: 13, d: "Frango desfiado, alface e tomate." }
    ] },
    { id: "artesanais", foto: true, nome: "Artesanais", itens: [
      { f: "piscina-de-cheddar", n: "Piscina de Cheddar", p: 30, d: "Pão brioche, carne artesanal e duas fatias de cheddar, servido sobre creme de cheddar com batata turbinada." },
      { f: "brioche-fit", n: "Brioche Fit", p: 22, d: "Pão brioche, blend bovino, mussarela, salada e molho da casa. Também na versão com frango." },
      { f: "misto-quente", n: "Misto Quente", p: 10, d: "Pão de forma na chapa com o dobro de presunto e muçarela." },
      { f: "crispy-chicken", n: "Crispy Chicken", p: 35, esgotado: true, d: "Pão brioche, hambúrguer artesanal de frango crocante, cheddar, muçarela empanada, alface e maionese de cheddar. Também com hambúrguer bovino." },
      { f: "brioche-supreme", n: "Brioche Supreme", p: 35, esgotado: true, d: "Pão brioche, hambúrguer bovino artesanal, muçarela empanada, bacon, anéis de cebola e maionese de bacon da casa." }
    ] },
    { id: "trios", foto: true, nome: "Trios", itens: [
      { f: "trio-tradicional", n: "Trio Tradicional", p: 24, d: "X-Tudo, batata frita e um Guara Crac." },
      { f: "trio-duplo", n: "Trio Duplo", p: 27, d: "X-Tudo Duplo, batata frita e um Guara Crac." },
      { f: "trio-turbinado-1", n: "Trio Turbinado 1.0", p: 32, d: "X-Tudo, batata com creme de cheddar e bacon e um Guara Crac." },
      { f: "trio-turbinado-2", n: "Trio Turbinado 2.0", p: 36, d: "X-Tudo, batata com creme de cheddar e bacon e uma Coca-Cola lata." }
    ] },
    { id: "box", foto: true, nome: "Box", itens: [
      { f: "box-biju", n: "Box Biju", p: 95, d: "Oito mini sanduíches variados, batata turbinada com cheddar e bacon e quatro molhos." },
      { f: "box-galera", n: "Box Galera", p: 100, d: "Dois X-Tudo, dois Egg X Bacon e uma porção de batata turbinada." },
      { f: "box-casal", n: "Box Casal", p: 60, d: "Dois mini X-Tudo, dois mini Picanha Cheddar Bacon, batata turbinada e quatro molhos." },
      { f: "box-explosao", n: "Box Explosão", p: 55, d: "Dois X-Tudo no tamanho tradicional, batata turbinada, maionese caseira e ketchup." },
      { f: "box-turbinada", n: "Box Turbinada", p: 55, d: "Caixa de batata com cheddar e bacon." }
    ] },
    { id: "dogs", foto: true, nome: "Cachorro-quente", itens: [
      { f: "cachorro-quente", n: "Cachorro Quente", p: 7, esgotado: true, d: "Salsicha, milho, ervilha, ovo de codorna, bacon, batata palha, maionese e ketchup." },
      { f: "cachorro-quente-mussarela", n: "Cachorro Quente com Mussarela", p: 9, esgotado: true, d: "Salsicha, milho, ervilha, ovo de codorna, bacon e batata palha, coberto com muçarela derretida." },
      { f: "cachorro-quente-linguica", n: "Cachorro Quente Linguiça", p: 10, esgotado: true, d: "Linguiça, milho, ervilha, ovo de codorna, bacon, batata palha, maionese e ketchup." },
      { f: "dog-frango-cheddar", n: "Dog Frango Cheddar", p: 14, esgotado: true, d: "Frango desfiado, milho, muçarela, creme de cheddar da casa, bacon, batata palha, molho verde e ovo de codorna." }
    ] },
    { id: "nhoque", foto: true, nome: "Nhoque", itens: [
      { f: "nhoque-4-queijos-bacon", n: "Nhoque 4 Queijos com Bacon", p: 30, esgotado: true, d: "500 g. Massa de aipim, molho branco caseiro, provolone, parmesão, mussarela, gorgonzola e bacon crocante." },
      { f: "nhoque-4-queijos", n: "Nhoque 4 Queijos", p: 30, esgotado: true, d: "500 g. Massa de aipim, molho branco caseiro, provolone, parmesão, mussarela e gorgonzola." },
      { f: "nhoque-carne-seca-requeijao", n: "Nhoque Carne Seca com Requeijão", p: 30, esgotado: true, d: "500 g. Massa de aipim, carne seca ao molho pomodoro, requeijão crioulo, mussarela e azeite." },
      { f: "nhoque-costela-requeijao", n: "Nhoque Costela com Requeijão", p: 30, esgotado: true, d: "500 g. Massa de aipim, molho pomodoro, costela desfiada, requeijão crioulo, mussarela e azeite." }
    ] },
    { id: "porcoes", foto: true, nome: "Porções", itens: [
      { f: "batata-turbinada-g", n: "Batata Turbinada G", p: 28, d: "Com creme de cheddar da casa e bacon." },
      { f: "batata-g-mussarela", n: "Batata G + Mussarela", p: 20, d: "Porção grande coberta com mussarela." },
      { f: "batata-turbinada-p", n: "Batata Turbinada P", p: 16, d: "Com creme de cheddar da casa e bacon." },
      { f: "batata-comum-g", n: "Batata Comum G", p: 16, d: "Porção grande de batata frita." },
      { f: "batata-comum-p", n: "Batata Comum P", p: 10, d: "Porção pequena de batata frita." },
      { f: "onion-rings", n: "Onion Rings", p: 12, d: "Porção com 10 unidades." }
    ] },
    { id: "bebidas", foto: true, nome: "Bebidas", itens: [
      { f: "guara-crac", n: "Guara Crac", p: 2.5, d: "" },
      { f: "guaravita", n: "Guaravita", p: 2.5, d: "" },
      { f: "coca-cola-lata", n: "Coca-Cola Lata", p: 8, d: "" },
      { f: "coca-cola-lata-zero", n: "Coca-Cola Lata Zero", p: 8, d: "" },
      { f: "coca-cola-zero-600ml", n: "Coca-Cola Zero 600ml", p: 10, d: "" },
      { f: "flexa-guarana-2-litros", n: "Flexa Guaraná 2 litros", p: 10, d: "" },
      { f: "coca-cola-2-litros", n: "Coca-Cola 2 litros", p: 15, d: "" },
      { f: "coca-cola-zero-2-litros", n: "Coca-Cola Zero 2 litros", p: 15, d: "" },
      { f: "coca-cola-600ml", n: "Coca-Cola 600ml", p: 10, esgotado: true, d: "" }
    ] }
  ]
};
