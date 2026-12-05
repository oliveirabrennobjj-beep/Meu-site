# Hotel Patropi — site

Site estático (HTML, CSS e JS, sem build) do Hotel Patropi e da Churrascaria Patropi,
Rodovia BR-101, Km 206, Casimiro de Abreu (RJ).

**Fase atual: prévia para o dono.** Com `previa: true`, os botões de WhatsApp e de ligar
não chamam ninguém: mostram um aviso explicando o que vão fazer quando o site estiver no ar.

No ar: <https://oliveirabrennobjj-beep.github.io/Meu-site/hotel-patropi/>

## Ver no computador

```bash
cd hotel-patropi
python3 -m http.server 8000
```

Abra <http://localhost:8000>.

## Onde mudar as coisas

Quase tudo fica em `assets/js/config.js`:

| O que | Campo |
|---|---|
| Modo prévia (etiquetas "a confirmar" e cliques sem efeito) | `previa` (`true` agora; `false` para publicar de verdade) |
| WhatsApp da recepção (hoje provisório: `5522000000000`) | `whatsapp` (55 + DDD + número, só dígitos) |
| Mensagem padrão do WhatsApp | `mensagemWhatsApp` |
| Telefones, e-mail, endereço | `telefones`, `email`, `endereco`, `cidade` |
| Check-in, check-out, total de quartos, pagamento | `checkin`, `checkout`, `totalQuartos`, `formasPagamento` |
| Horário da churrascaria | `churrascaria.horarios` |
| Quartos (nome, capacidade, itens, foto) | `quartos` (cada um vira uma aba; `foto` vazia usa a foto do quarto que já existe) |
| Avaliações do Google (só aparecem as que têm texto) | `avaliacoes` |
| Mapa e link "Ver todas no Google" | `mapaUrl`, `avaliacoesUrl` |

O `index.html` já vem com os mesmos textos escritos, para o Google ler mesmo sem JavaScript.
Ao trocar um dado importante (telefone, horário), troque também no `index.html` e nos dados
estruturados (`application/ld+json`, no `<head>`).

## Topo com entrada guiada

Ao rolar, a página leva da fachada (`01`) para a entrada (`02`) e para dentro do quarto (`03`),
e marca o que aparece na foto do quarto. Está no começo do `index.html` (seção `passeio`).

- Marcações do quarto: os `<li class="ponto">`. `data-xy="0.23 0.15"` é a posição na foto
  (0 a 1, da esquerda e de cima). Só marque o que aparece na foto.
- Enquadramento de cada foto: `data-ancora` (computador), `data-ancora-m` (celular),
  `data-foco` (para onde a câmera vai) e `data-zoom` (zoom inicial e final).
- Quem pede menos movimento no celular vê só a fachada, como um topo comum.
- Vídeos da rolagem: `docs/capturas/hotel-patropi/rolagem-computador.mp4` e `rolagem-celular.mp4`.

## Reserva, quartos e contato

- **Quartos em abas**: cada tipo de quarto do `config.js` vira uma aba. "Reservar este quarto" leva ao
  calendário com o quarto já escolhido.
- **Reserve direto com o hotel**: calendário de entrada e saída (dois meses no computador, um no
  celular), adultos, crianças e quarto. O botão monta a mensagem e abre o WhatsApp da recepção.
  Se o grupo passar da capacidade do quarto, aparece um aviso.
- **Ainda em dúvida?**: faixa no fim com nome, assunto e mensagem, enviada pelo WhatsApp.
- **Região**: cada lugar da placa abre a rota no Google Maps saindo do hotel.
- **Como chegar**: botão "Copiar endereço".
- Títulos com uma palavra em itálico: marque com `<em>` no `index.html`.

## Fotos

Em `assets/img/`, cada foto em dois tamanhos WebP (`-1200` e `-640`), com o mesmo tratamento
de luz (um pouco mais quente e com mais contraste). Para trocar, salve a nova foto com o
mesmo nome nos dois tamanhos.

| Arquivo | Onde aparece |
|---|---|
| `01-fachada-hotel` | Banner do topo |
| `02-entrada-jardim` | O hotel |
| `03-quarto` | Quartos e suítes |
| `04-buffet-restaurante`, `05-salao-restaurante` | Churrascaria |
| `06-cafe-da-manha` | Faixa do café da manhã (a original é pequena: 800 px) |
| `07-estacionamento` | "O que já vem com a sua estadia" (rosto de uma pessoa desfocado) |
| `compartilhar.jpg` | Imagem que aparece ao mandar o link no WhatsApp (1200×630) |

## Pendências com o dono

1. Número do WhatsApp da recepção.
2. Horário de check-in (12h?) e check-out (10h?).
3. Quantidade de quartos (cerca de 25?).
4. Nomes, capacidade e camas de cada tipo de quarto (hoje: Standard, Suíte, Suíte Família, provisórios).
5. Formas de pagamento.
6. 3 avaliações reais do Google para colar em `avaliacoes`.
7. Uma foto de cada tipo de quarto (hoje há uma foto só; coloque em `quartos[].foto`).
8. Fotos 360° ou planta dos quartos, se quiser a visita virtual por dentro.
9. Quando aprovar: `previa: false` no `config.js`.
