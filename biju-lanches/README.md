# Biju Lanches

Prévia do site da Biju Lanches (Casimiro de Abreu - RJ). HTML, CSS e JavaScript puros, sem instalação.

## Como ver
Abra `index.html` com dois cliques. Depois do merge em `main`, fica em <https://oliveirabrennobjj-beep.github.io/Meu-site/biju-lanches/>.

## As três versões (um site só)
| Versão | Link | O que faz |
|---|---|---|
| Programador | `/programador/` | Mostra o site em moldura, com botão de celular ou computador e de loja aberta, fechada ou pelo horário. Copia os links do cliente. |
| Cliente, aberta | `/aberta/` | Entra direto, loja aberta a qualquer hora. |
| Cliente, fechada | `/fechada/` | Entra direto no aviso de fechado. |

As três abrem o mesmo `index.html`: mudou o site, mudou em todas. Celular ou computador é automático. Nelas o WhatsApp só mostra um aviso (`previa` no fim do link). O link oficial, sem nada no fim, abre e fecha pelo horário e chama a loja de verdade.

**Combinado para depois:** painel do dono para marcar item como esgotado e o site mudar na hora. Precisa de um banco de dados com senha, porque o site hoje é só arquivo.

## Onde mudar
- **Preço, nome, descrição, item esgotado, WhatsApp:** `assets/js/config.js`. Para esgotar um item, acrescente `esgotado: true`.
- **Lanches da capa e do carrossel e cor de fundo:** `capa` e `destaques`, no mesmo arquivo. O texto do carrossel é a descrição do próprio item.
- **Horário:** `horario`, um por dia da semana: `["18:30", null]` abre 18:30 e o fechamento ainda não foi confirmado; `null` não abre. Trocar o segundo `null` por `"23:30"` já muda o rodapé, o menu, a sacola e o aviso para "das 18:30 às 23:30". Pode passar da meia-noite (`"01:00"`). Sem fechamento, o aviso mostra "aberto" até meia-noite. Folga ou feriado: data em `folgas`.
- **Loja fechada:** no dia que não abre (segunda e `folgas`), a entrada para em "Estamos fechados" e nenhum botão de pedido funciona. Nos outros dias o pedido funciona a qualquer hora; antes das 18:30 a sacola avisa que a loja ainda vai abrir. Para mostrar o site a qualquer hora, use `?loja=aberta` no fim do link (ou `?loja=fechada` para ver o aviso).
- **Entrega:** `entrega` (`taxa`, `tempo`, `minimo`, `bairros`). Enquanto for `null`, o site não mostra número: diz que a loja confirma na conversa, ou esconde a linha.
- **Só delivery:** não existe retirada. O endereço da loja não aparece em lugar nenhum do site (o dono trabalha de casa), nem link de mapa. Não acrescente.
- **Pagamento:** o cliente escolhe Pix, dinheiro (com troco), débito ou crédito e paga na hora.
- **Troco:** valor menor que o total trava o fechamento, com aviso. Maior mostra "Seu troco", que sai também na mensagem e na notinha, sempre sem a taxa.
- **Botão do WhatsApp:** o ícone solto só aparece quando a pessoa rola para cima, para, e o canto está livre: nunca em cima de texto, foto ou botão.
- **Mensagem do WhatsApp:** cada item, cada adicional e cada dado sai em uma linha, com um risco entre os itens. Montada em `link()` e `dados()`, no `assets/js/main.js`; a notinha usa os mesmos dados.
- **Versão dos arquivos:** o `index.html` chama os CSS e JS com `?v=NÚMERO`. Ao mudar um deles, aumente o número: sem isso o celular pode mostrar a versão antiga guardada.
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
- [ ] Chave Pix, se quiser receber antes da entrega.
- [ ] Tempo médio de entrega, pedido mínimo e bairros atendidos.
- [ ] Conferir com o dono a lista de adicionais e valores (veio do Brendi; "Onion Rings" voltou em 27/12/2026).
- [ ] Desconto de combo: o "Monte seu combo" saiu porque só somava os preços e ficava mais caro que o trio pronto. Volta se a loja der um valor.
- [ ] Aprovar as frases da capa.
- [ ] Taxa de entrega: o Brendi mostra R$ 4 até 6 km, Tabicun R$ 6 ou R$ 8, Ipuca R$ 15, Professor Souza e Córrego da Luz R$ 20. O site ainda não soma; confirmar antes.
- [ ] Descrição do Egg Cheddar Burguer da linha X Frango (no Brendi o texto fala em carne, a foto mostra frango).
- [ ] Logo oficial em alta, sem o gorro de Natal (a loja usa três versões).

Em 27/12/2026 estavam esgotados no Brendi e aparecem como "Esgotado": nhoques, cachorros-quentes, Crispy Chicken, Brioche Supreme e Coca-Cola 600ml. Voltou? Apague `esgotado: true` do item.

## De onde vieram as fotos
Instagram @biju_lanches (mural, parte da capa e do carrossel, placa Diamante, logo). A foto da placa foi endireitada e o reflexo do celular saiu; os números são os da placa e cardápio da loja no Brendi (70 itens).
