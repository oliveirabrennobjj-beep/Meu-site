// Monta previa/index.html: a página pública que o cliente abre pelo link do WhatsApp.
// As fotos ficam em previa/img/demo (o workflow do GitHub Pages copia img/demo para lá).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(path.join(raiz, "dist-previa/previa.css"), "utf8");
const js = readFileSync(path.join(raiz, "dist-previa/previa.js"), "utf8");
if (/<\/style/i.test(css)) throw new Error("O CSS contém </style> e quebraria a página.");

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Prévia do site | BN Digital</title>
<meta name="description" content="Prévia do site feita pela BN Digital.">
<meta name="robots" content="noindex">
<meta property="og:title" content="Prévia do seu site">
<meta property="og:description" content="Feita pela BN Digital, de Casimiro de Abreu. Toque para ver.">
<meta property="og:image" content="https://oliveirabrennobjj-beep.github.io/Meu-site/logo-bn-digital.png">
<link rel="icon" href="../favicon.png">
<style>${css.trim()}</style>
<style>html,body{height:auto;overflow:auto}</style>
</head>
<body>
<div id="root"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js"></script>
<script>${js.trim().replace(/<\/script/gi, "<\\/script")}</script>
</body>
</html>
`;

const pasta = path.join(raiz, "../previa");
mkdirSync(pasta, { recursive: true });
writeFileSync(path.join(pasta, "index.html"), html);
console.log(`previa/index.html: ${(html.length / 1024).toFixed(0)} KB`);
