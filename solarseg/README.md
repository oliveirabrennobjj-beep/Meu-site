# SolarSeg — site

Site estático (HTML, CSS e JS, sem build) da SolarSeg: energia solar, venda,
instalação e homologação de painéis em Barra de São João (RJ).

**Fase atual: prévia para o dono.** `previa: true` no `config.js`: os botões de
WhatsApp mostram um aviso em vez de abrir a conversa. Nada no site foi inventado:
avaliações são textos de exemplo marcados como tal, e o que falta está em "Pendências".

## Ver no computador

```bash
cd solarseg
python3 -m http.server 8000
```

Abra <http://localhost:8000>.

## Onde mudar as coisas

Tudo em `assets/js/config.js`:

| O que | Campo |
|---|---|
| Número do WhatsApp (todos os botões e o formulário) | `WHATSAPP_NUMBER` (só dígitos, com 55 + DDD) |
| Mensagem que já vem escrita | `mensagemWhatsApp` |
| Prévia ligada / desligada | `previa` (`false` para publicar de verdade) |
| Instagram / Facebook | `instagram`, `facebook` (vazio = busca no Google) |
| Rua e bairro | `endereco` |
| Link do "Como chegar" | `mapaUrl` (vazio = busca no Google Maps) |
| Página de avaliações do Google | `avaliacoesUrl` |
| História da empresa (seção "Sobre") | `historia` (vazio = parágrafo some) |

Cada botão pode ter a própria mensagem: atributo `data-msg` no `index.html`
(ex.: o cartão "Comercial" já pergunta sobre empresa).

Horário de atendimento e textos das avaliações estão direto no `index.html`
(seções `#contato`, rodapé e `.reviews`).

## Visual

Ver `DESIGN.md`. Cores, fontes e tempos de animação no topo de `assets/css/styles.css`.

## Fotos

As fotos em `assets/img/` são do Pexels (licença livre), escolhidas para combinar
com o print do site atual: instaladores com colete e capacete, telhado, close das placas.
O rodapé avisa "Fotos ilustrativas". Para trocar por fotos da SolarSeg, salve em WebP
com o mesmo nome do arquivo.

## Pendências antes de publicar

1. Número real do WhatsApp (`WHATSAPP_NUMBER`) e depois `previa: false`.
2. Links do Instagram e do Facebook.
3. Endereço (ou bairro) e horário de atendimento.
4. Fotos reais de obras da SolarSeg (hero, serviços, galeria).
5. Avaliações reais do Google (3 textos com nome) e link da página de avaliações.
6. História da empresa: quem está à frente, desde quando atende.
7. Logo em SVG ou PNG transparente (hoje o nome está escrito com a fonte do site).
