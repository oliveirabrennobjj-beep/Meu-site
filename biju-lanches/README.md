# Biju Lanches

Prévia do site da Biju Lanches (Casimiro de Abreu - RJ). HTML, CSS e JavaScript puros, sem instalação.

## Como ver
Abra `index.html` com dois cliques. Depois do merge em `main`, fica em <https://oliveirabrennobjj-beep.github.io/Meu-site/biju-lanches/>.

## Links
| Versão | Link | O que faz |
|---|---|---|
| Oficial | `/` | Abre e fecha pelo horário e chama o WhatsApp da loja de verdade. |
| Prévia aberta | `/aberta/` | Loja aberta a qualquer hora. O WhatsApp só mostra um aviso. |
| Prévia fechada | `/fechada/` | Mostra o aviso de fechado. |
| Painel do dono | `/painel/` | Marca o que acabou; o site muda na hora. Pede senha. |

É um site só: mudou o `index.html`, mudou em todas. Celular ou computador é automático. O site não tem link para nenhuma das outras; cada uma é mandada quando o Brenno pedir.

## Painel de estoque
- Os itens marcados ficam em um banco Supabase (`estoque`, no `config.js`). O site lê ao abrir, a cada minuto, ao voltar para a aba e ao abrir a sacola. Item que acabou já dentro da sacola trava o fechamento, com aviso.
- A chave do `config.js` é pública e só lê. Para marcar é preciso a senha, conferida dentro do banco. **A senha não fica no repositório.**
- O que está no banco vale mais que o `esgotado: true` do `config.js`. Sem internet ou com o banco parado, vale o `config.js`.
- O plano grátis do Supabase para sozinho depois de uma semana sem uso: é só reativar no painel do Supabase.

## Onde mudar
- **Preço, nome, descrição, item esgotado, WhatsApp:** `assets/js/config.js`. Para esgotar um item, use o painel (ou `esgotado: true`).
- **Banners do topo:** `vitrine`, no mesmo arquivo: o lanche (`f`) e a cor (`vermelho`, `creme`, `ouro`, `dois`). Entram os seis primeiros; esgotado é pulado. Foto recortada em `assets/img/palco/`.
- **O que vem nos trios e boxes:** `vem`, em cada item.
- **Botões do rodapé:** `abas`, com as categorias de cada um. Aba com tudo esgotado some e volta sozinha.
- **Horário:** `horario`, um por dia da semana: `["18:30", null]` abre 18:30 e o fechamento ainda não foi confirmado; `null` não abre. Trocar o segundo `null` por `"23:30"` já muda o rodapé, a sacola e o aviso para "das 18:30 às 23:30". Pode passar da meia-noite (`"01:00"`). Sem fechamento, o aviso mostra "aberto" até meia-noite. Folga ou feriado: data em `folgas`.
- **Loja fechada:** no dia que não abre (segunda e `folgas`), a entrada para em "Estamos fechados" e nenhum botão de pedido funciona. Nos outros dias o pedido funciona a qualquer hora; antes das 18:30 a sacola avisa que a loja ainda vai abrir. Para mostrar o site a qualquer hora, use `?loja=aberta` no fim do link (ou `?loja=fechada` para ver o aviso).
- **Entrega:** `entrega` (`taxa`, `tempo`, `minimo`, `bairros`). Enquanto for `null`, o site não mostra número: diz que a loja confirma na conversa, ou esconde a linha.
- **A loja (nota, avaliações e história):** `loja`, no `config.js`. A nota 5,0 e as 227 avaliações são do Google, conferidas em 30/12/2026: atualizar de vez em quando. `historia` é uma frase sobre o começo da loja (ano, quem abriu); só entra com a palavra do dono. O título é a frase da bio do Instagram e o recado é da legenda do post da placa. Não pôr link para as avaliações: a página do Google mostra o endereço. Fica no fim da página; quem leva até lá é o botão da nota, embaixo dos banners.
- **Só delivery:** não existe retirada. O endereço da loja não aparece em lugar nenhum do site (o dono trabalha de casa), nem link de mapa. Não acrescente.
- **Pagamento:** o cliente escolhe Pix, dinheiro (com troco), débito ou crédito e paga na hora.
- **Troco:** valor menor que o total trava o fechamento, com aviso. Maior mostra "Seu troco", que sai também na mensagem e na notinha, sempre sem a taxa.
- **Botão do WhatsApp:** o ícone solto só aparece quando a pessoa rola para cima, para, e o canto está livre: nunca em cima de texto, foto ou botão.
- **Mensagem do WhatsApp:** cada item, cada adicional e cada dado sai em uma linha, com um risco entre os itens. Montada em `link()` e `dados()`, no `assets/js/main.js`; a notinha usa os mesmos dados.
- **Versão dos arquivos:** o `index.html` chama os CSS e JS com `?v=NÚMERO`. Ao mudar um deles, aumente o número: sem isso o celular pode mostrar a versão antiga guardada.
- **Atualização sozinha:** ao abrir ou voltar para a página, o site confere se a versão no ar é mais nova que a guardada no celular e recarrega uma vez (`atualizar()` no `main.js`). Não recarrega com a sacola aberta nem com alguém digitando.
- **Faixa "Quer levar junto?" da sacola:** `levaJunto`, na ordem em que aparece. Arrasta para o lado.
- **Frase de cada categoria:** `frase`, no `config.js` (só os Trios usam).
- **Cores e fontes:** topo de `assets/css/styles.css`.
- **Foto de item:** `assets/img/itens/<nome>.webp` (480 x 480).
- **Foto de cada categoria do cardápio:** `assets/img/cat/<id>.webp`, ligada por `foto: true` no `config.js`.
- **Pedido guardado:** a sacola, os adicionais, o nome e o endereço ficam no celular do cliente por 50 minutos depois que ele sai (`guardarMinutos` no `config.js`). Passou disso, zera.
- **Adicionais:** lista, grupos e preços em `adicionais`; o que não aceita adicional fica em `semAdicional` e vai direto para a sacola. Vieram do cardápio da loja no Brendi em 27/12/2026.
- **Ruas:** `assets/js/ruas.js`, 1.067 ruas do município (IBGE, Prefeitura, leis da Câmara, OpenStreetMap e a lista do Brenno, conferida rua por rua). Rua que faltar: acrescente uma linha. Rua sem bairro conhecido aparece por último, com "escreva o bairro". O cliente também pode digitar livre.
- **Demonstração sem chamar a loja:** `previa: true` no `config.js`.

## Pendências com a loja
- [ ] Confirmar se o (22) 99935-0199 recebe pedidos: um post fixado chama o número de "suporte".
- [ ] Horário de fechamento de cada dia.
- [ ] História: em que ano abriu, quem começou e de onde vem o nome "Biju". Vai em `loja.historia`.
- [ ] Chave Pix, se quiser receber antes da entrega.
- [ ] Tempo médio de entrega, pedido mínimo e bairros atendidos.
- [ ] Conferir com o dono a lista de adicionais e valores (veio do Brendi; "Onion Rings" voltou em 27/12/2026).
- [ ] Desconto de combo: o "Monte seu combo" saiu porque só somava os preços e ficava mais caro que o trio pronto. Volta se a loja der um valor.
- [ ] Conferir o conteúdo dos boxes (`vem`), tirado das descrições do Brendi.
- [ ] Taxa de entrega: o Brendi mostra R$ 4 até 6 km, Tabicun R$ 6 ou R$ 8, Ipuca R$ 15, Professor Souza e Córrego da Luz R$ 20. O site ainda não soma; confirmar antes.
- [ ] Descrição do Egg Cheddar Burguer da linha X Frango (no Brendi o texto fala em carne, a foto mostra frango).
- [ ] Logo oficial em alta, sem o gorro de Natal (a loja usa três versões).

Em 30/12/2026 estavam esgotados no Brendi e aparecem como "Esgotado": nhoques, Crispy Chicken, Brioche Supreme, Box Biju, Box Casal, Guaravita, Flexa Guaraná 2L e Coca-Cola Zero 2L. Voltou? Marque no painel.

## De onde vieram as fotos
Instagram @biju_lanches (mural, parte dos banners, placa Diamante, logo). A foto da placa foi endireitada e o reflexo do celular saiu; os números são os da placa e cardápio da loja no Brendi (70 itens).

## Versão nova do visual (em teste desde 31/12/2026)
O site oficial não muda até o Brenno aprovar. A versão nova é a mesma página com `?nova` no fim do link (atalho: `/nova/`).
`?nova=1,3` liga só essas mudanças. Visual em `assets/css/nova.css`; textos e ordem no `main.js`, onde aparece `N(número)`.

1. Cardápio com foto quadrada no fundo marrom (`assets/img/marrom/`), cartão e "+" vermelho
2. Esgotados juntos no fim da categoria, pequenos e sem botão
3. Entrega com rótulo pequeno e valor forte
4. Barra creme "Pedir no WhatsApp" com a logo. É imagem (`pedir-zap.webp`), porque o Samsung Internet repinta cor
5. Vermelho para ação, amarelo só em preço e nota, verde só no ponto de aberto
6. Selos embaixo dos banners e números da loja depois dos trios
7. "Subtotal (sem a taxa)" e troco sobre o valor final
8. Títulos e campo do troco longe das barras fixas
9. Um "Egg Cheddar Burguer" só (sai o de R$ 22) e tamanho das bebidas

Recusou uma? Tire o número da lista no começo do `index.html`. Aprovou tudo? Passe o CSS para o `styles.css`, tire os `N()` e apague `/nova/`.
