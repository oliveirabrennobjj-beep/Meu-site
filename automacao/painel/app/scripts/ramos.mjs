// Confere o ramo de lojas de verdade (nome + tipo do Google) contra o que o painel decide.
// Cada linha é um erro que já aconteceu (ou um nome misto que NÃO pode mudar). Roda antes do testar.mjs.
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const aqui = path.dirname(fileURLToPath(import.meta.url));
const { buildSync } = require("esbuild");

const saida = buildSync({
  entryPoints: [path.join(aqui, "../src/painel/leads.ts")],
  bundle: true,
  format: "cjs",
  platform: "node",
  write: false,
  logLevel: "error",
}).outputFiles[0].text;
const arquivo = path.join(mkdtempSync(path.join(tmpdir(), "ramos-")), "leads.cjs");
writeFileSync(arquivo, saida);
const { ramoDe, ramoSuspeito, numeroDeOutroNegocio, subnichoDe, divulgacaoDe, podeOferecerDivulgacao, paraODono, TEXTOS_PADRAO, textoFinalSite } = require(arquivo);

// [nome, tipo do Google, ramo esperado]
const CASOS = [
  // O nome claro vence o tipo errado do Google
  ["Barão Classic Suplementos", "Festas e eventos", "farmacia"],
  ["Spallace Pizzaria", "Lanchonete", "pizzaria"],
  ["Master Pizza Unamar", "Restaurante", "pizzaria"],
  ["Pizzatruck Terramar", "Restaurante", "pizzaria"],
  ["Duff Duff Deposito de Bebidas & Tabacaria.", "Bar", "mercado"],
  ["DEPOSITO DE AGUA E BEBIDAS IVAN", "Bar", "mercado"],
  ["Deposito de bebidas B.M", "Lanchonete", "mercado"],
  ["Barbearia do Rafael", "Salão de Beleza", "barbearia"],
  ["Kintal Espaço Festa", "Espaço para dança", "festa"],
  ["Pousada Tucunaré", "Imobiliária de aluguéis por temporada", "geral"],
  ["Casa da Sogra Restaurante", "Hamburgueria", "restaurante"],
  ["X-Cyber Informática", "Papelaria", "servicos"],
  ["Clínica de Estética - Iva Costa", "Clínica especializada", "estetica"],
  // Nome misto ou certo como o Google disse: não pode mudar
  ["Restaurante e Pizzaria Tia Aretha", "Restaurante brasileiro", "restaurante"],
  ["Zezé's Lanchonete & Pizzaria", "Lanchonete", "hamburgueria"],
  ["mercadinho maravilha do cajú", "Padaria", "mercado"],
  ["Sorveteria Expresso", "Doceria", "acai"],
  ["Evy - Extensão de Cilios, Sobrancelhas e Spa.", "Salão de sobrancelhas", "salao"],
  ["Tia Claudia - Doces e Massas", "Lanchonete", "padaria"],
  ["Mania do Doce Bar e Mercearia", "Bar", "restaurante"],
  ["Maolly Padaria, Mercearia e Lanchonete", "padaria", "padaria"],
  ["Boutique Spa", "Centro de saúde e beleza", "massagem"],
  ["Luck doces e salgados", "Lanchonete", "hamburgueria"],
  ["Restaurante e Lanchonete Petisco do Mar", "Lanchonete", "hamburgueria"],
  ["Salah esfiharia e pizzaria", "Lanchonete", "hamburgueria"],
  ["Dr.fitness Loja de Suplementos - Rio das ostras", "Loja de vitaminas e suplementos", "farmacia"],
  ["Savona Odontologia e Estética", "Dentista", "dentista"],
  ["Madame Merlot Adega e Wine Bar - (Rio das Ostras)", "Restaurante", "restaurante"],
  ["Mr Fit Rio das Ostras", "Delivery", "restaurante"],
  ["Salão Capixaba", "Barbearia", "barbearia"],
  ["Bar e Depósito do Maicon", "Distribuidor de bebidas", "mercado"],
];
for (const [nome, tipo, esperado] of CASOS) {
  assert.equal(ramoDe({ nome, tipo }).id, esperado, `${nome} (${tipo}) deveria ser ${esperado}`);
}

// O ramo escolhido à mão sempre ganha das regras
assert.equal(ramoDe({ nome: "Spallace Pizzaria", tipo: "Lanchonete", ramo: "hamburgueria" }).id, "hamburgueria");

// Aviso "o nome parece de…": só quando o nome aponta outro ramo e o Brenno ainda não escolheu
assert.equal(ramoSuspeito({ nome: "Dog House", tipo: "Pet Shop" })?.id, "hamburgueria");
assert.equal(ramoSuspeito({ nome: "Dog House", tipo: "Pet Shop", ramo: "pet" }), null, "escolhido à mão não avisa");
assert.equal(ramoSuspeito({ nome: "Zezé's Lanchonete & Pizzaria", tipo: "Lanchonete" }), null, "nome misto não avisa");
assert.equal(ramoSuspeito({ nome: "Clínica Unamais", tipo: "Cirurgião dentista" }), null, "'Clínica' não decide");
assert.equal(ramoSuspeito({ nome: "Cs beauty studio", tipo: "Esteticista" }), null, "mesma família não avisa");

// Número cujo WhatsApp Business é de OUTRO tipo de negócio (caso Ateliê Motta Nails × Sardenberg Advocacia, 30/11)
const zap = (nome) => ({ nome, confere: false, em: "2026-11-20T00:00:00.000Z" });
const outro = (nome, tipo, zapNome) => numeroDeOutroNegocio({ nome, tipo, whatsapp: "5522900000000", zap: zap(zapNome) })?.id ?? null;
assert.equal(outro("Ateliê Motta Nails", "Manicure", "Sardenberg Advocacia"), "escritorio");
assert.equal(outro("Borracharia top 10", "Borracharia", "Mh kits Pegue e Monte e festa na mesa"), "festa");
assert.equal(outro("Barbearia do Ziel", "Barbearia", "Moto taxi 24 hrs"), "oficina");
assert.equal(outro("Boah Pele", "Centro de saúde e beleza", "Estetica E Saude"), null, "beleza e estética são parecidas");
assert.equal(outro("Mr Lanches e Salgadinhos", "Delivery", "M/R Hamburgueria delivery Casimiro de Abreu Rj"), null, "comida e comida");
assert.equal(outro("Dra. Elaine Pires", "Fisioterapeuta", "Spine Pilates e Quiropraxia"), null, "fisio e pilates");
assert.equal(outro("Loja X", "Loja", "Maria"), null, "nome de pessoa não diz nada");
assert.equal(numeroDeOutroNegocio({ nome: "Ateliê Motta Nails", tipo: "Manicure", whatsapp: "5522900000000" }), null, "sem conferência não trava");
assert.equal(
  numeroDeOutroNegocio({ nome: "Ateliê Motta Nails", tipo: "Manicure", whatsapp: "5522900000000", whatsappCerto: "5522911112222", zap: zap("Sardenberg Advocacia") }),
  null,
  "número corrigido destrava",
);

// Sub-nicho: loja de variedades tem prévia própria (caso Magazine Elena, 04/12)
const sub = (nome, tipo) => subnichoDe({ nome, tipo })?.id ?? null;
assert.equal(sub("Magazine Elena", "Loja"), "variedades");
assert.equal(sub("Bazar Menta Rio", "Loja de variedades"), "variedades");
assert.equal(sub("Artmanha", "Loja de artigos domésticos"), "variedades");
assert.equal(sub("Bazar da construção", "Loja de materiais de construção"), null, "bazar de construção continua construção");
assert.equal(ramoDe({ nome: "Magazine Elena", tipo: "Loja" }).id, "geral");

// Divulgação (tráfego pago): só nos ramos que combinam com anúncio local, e só depois do primeiro contato.
const div = (nome, tipo) => divulgacaoDe({ nome, tipo });
assert.equal(div("Equipe Viana BJJ", "Academia de jiu-jitsu"), "marcar uma aula experimental");
assert.equal(div("Barbearia Louzada", "Barbearia"), "marcar horário");
assert.equal(div("Ostra's Hamburgueria Artesanal", "Hamburgueria"), "fazer pedido");
assert.equal(div("Mercadinho da Lu", "Mercado"), null, "mercado não combina");
assert.equal(div("Farmácia Popular", "Farmácia"), null, "farmácia não combina");
assert.equal(div("Sardenberg Advocacia", "Advogado"), null, "advocacia não anuncia assim");
assert.equal(podeOferecerDivulgacao({ nome: "Equipe Viana BJJ", tipo: "Academia de jiu-jitsu", status: "enviado" }), false, "sem resposta não oferece");
assert.equal(podeOferecerDivulgacao({ nome: "Equipe Viana BJJ", tipo: "Academia de jiu-jitsu", status: "respondeu" }), true);

// Mensagem pro dono não pede "falar com o dono" (caso Schneider Olmi, 07/12)
const proDono = paraODono(TEXTOS_PADRAO.casimiroAmbas, { nome: "Escritório X", dono: { nome: "Ana", em: "2026-12-07" } });
assert.ok(proDono.startsWith("Oi, Ana, "), "abre com o nome do dono");
assert.ok(!/dono ou a dona/.test(proDono), "dono não recebe pedido pra falar com o dono");
assert.ok(proDono.endsWith("pra você?"), "termina perguntando o horário");

// Texto de depois da prévia: advogado e consultório não são "loja" (caso Schneider Olmi, 07/12)
const finalAdv = textoFinalSite({ nome: "Schneider Olmi Advocacia", tipo: "Advogado" });
assert.ok(!/loja|produtos/.test(finalAdv), "advocacia sem loja nem produtos");
assert.ok(finalAdv.includes("site do escritório!"), "advocacia fala do escritório");
assert.ok(textoFinalSite({ nome: "Clínica Sorriso", tipo: "Dentista" }).includes("site do consultório!"), "dentista fala do consultório");
const finalPizza = textoFinalSite({ nome: "Spallace Pizzaria", tipo: "Pizzaria" });
assert.ok(finalPizza.includes("site da sua loja!") && finalPizza.includes("cardápio"), "pizzaria igual a antes");

console.log(`ramos ok: ${CASOS.length} nomes conferidos`);
