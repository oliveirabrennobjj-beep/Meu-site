/*
  DADOS DO HOTEL PATROPI
  Quase tudo que muda no site sai daqui. Troque o texto entre aspas e salve.
  Campos vazios ("") somem do site.

  previa: true  -> mostra a etiqueta "a confirmar" ao lado do que o dono ainda
                   precisa confirmar (bom para apresentar a prévia).
  previa: false -> esconde as etiquetas (use quando for publicar de verdade).
*/
window.SITE = {
  previa: true,

  // WhatsApp da recepção: 55 + DDD + número, só dígitos.
  // TROCAR: 5522000000000 é provisório.
  whatsapp: "5522000000000",
  mensagemWhatsApp: "Olá! Vim pelo site e gostaria de fazer uma reserva no Hotel Patropi.",

  telefones: ["(22) 2778-2061", "(22) 2778-4678", "(22) 2778-1701"],
  email: "hotelpatropi.casimiro@gmail.com",

  endereco: "Rodovia BR-101, Km 206, nº 602, Loteamento Pedro Ratts",
  cidade: "Casimiro de Abreu - RJ, CEP 28860-000",
  mapaUrl: "https://maps.app.goo.gl/PJs8r1vAsqDxDvY69",
  avaliacoesUrl: "https://maps.app.goo.gl/PJs8r1vAsqDxDvY69",

  instagramHotel: "https://www.instagram.com/hotel_patropi/",
  instagramChurrascaria: "https://www.instagram.com/churrascariapatropi/",

  // A CONFIRMAR com o dono
  checkin: "12h",
  checkout: "10h",
  totalQuartos: "cerca de 25",
  formasPagamento: "", // ex.: "Pix, dinheiro e cartões de débito e crédito."

  churrascaria: {
    horarios: [
      { dias: "Segunda a sábado", hora: "11h às 22h" },
      { dias: "Domingo", hora: "11h às 17h" }
    ]
  },

  // PROVISÓRIO: nomes, capacidade e itens dos quartos. Confirme com o dono.
  quartos: [
    {
      nome: "Standard",
      capacidade: "Até 2 pessoas",
      itens: ["Cama de casal ou duas de solteiro", "Ar-condicionado split", "TV de tela plana", "Frigobar"]
    },
    {
      nome: "Suíte",
      capacidade: "Até 3 pessoas",
      itens: ["Cama de casal e cama de solteiro", "Ar-condicionado split", "TV de tela plana", "Frigobar"]
    },
    {
      nome: "Suíte Família",
      capacidade: "Até 4 pessoas",
      itens: ["Cama de casal e duas de solteiro", "Ar-condicionado split", "TV de tela plana", "Frigobar"]
    }
  ],

  // Cole aqui avaliações REAIS do Google (texto, nome e nota de 1 a 5).
  // Avaliação com texto vazio não aparece no site.
  avaliacoes: [
    { texto: "", nome: "", nota: 5 },
    { texto: "", nome: "", nota: 5 },
    { texto: "", nome: "", nota: 5 }
  ]
};
