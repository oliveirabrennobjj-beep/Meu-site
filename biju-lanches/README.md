# Biju Lanches

Prévia do site da Biju Lanches (Casimiro de Abreu - RJ). HTML, CSS e JavaScript puros, sem instalação.

## Como ver
Abra `index.html` com dois cliques. Depois do merge em `main`, fica em <https://oliveirabrennobjj-beep.github.io/Meu-site/biju-lanches/>.

## Onde mudar
- **Preço, nome, descrição, item esgotado, WhatsApp:** `assets/js/config.js`. Para esgotar um item, acrescente `esgotado: true`.
- **Lanches da capa e do carrossel, cor de fundo e frases:** `capa` e `destaques`, no mesmo arquivo.
- **Horário do aviso aberto/fechado:** `horario`, no mesmo arquivo. Sem hora de fechar confirmada, o site mostra "aberto" das 18:30 à meia-noite. Folga ou feriado: ponha a data em `folgas`.
- **Loja fechada:** no dia que não abre (segunda e `folgas`), a entrada para em "Estamos fechados" e nenhum botão de pedido funciona. Nos outros dias o pedido funciona a qualquer hora; antes das 18:30 a sacola avisa que a loja ainda vai abrir. Para mostrar o site a qualquer hora, use `?loja=aberta` no fim do link (ou `?loja=fechada` para ver o aviso).
- **Entrega e pagamento:** só entrega. O cliente escolhe Pix, dinheiro (com troco), débito ou crédito e paga na hora.
- **Faixa "Quer levar junto?" da sacola:** `levaJunto`, na ordem em que aparece. Arrasta para o lado.
- **Endereço e textos de horário:** `index.html`.
- **Cores e fontes:** topo de `assets/css/styles.css`.
- **Foto de item:** `assets/img/itens/<nome>.webp` (480 x 480). Para lanche, também `assets/img/grande/<nome>.webp` (800 x 800), usada no combo.
- **Foto de cada categoria do cardápio:** `assets/img/cat/<id>.webp`, ligada por `foto: true` no `config.js`.
- **Pedido guardado:** a sacola, os adicionais, o nome e o endereço ficam no celular do cliente por 50 minutos depois que ele sai (`guardarMinutos` no `config.js`). Passou disso, zera.
- **Adicionais:** lista e preços em `adicionais`; o que não aceita adicional fica em `semAdicional`. Vieram do cardápio da loja no Brendi em 27/12/2026.
- **Ruas:** `assets/js/ruas.js`, 1.085 ruas do município (IBGE, Prefeitura, leis da Câmara, OpenStreetMap e a lista do Brenno, conferida rua por rua). Rua que faltar: acrescente uma linha. O cliente também pode digitar livre.
- **Demonstração sem chamar a loja:** `previa: true` no `config.js`.

## Pendências com a loja
- [ ] Confirmar se o (22) 99935-0199 recebe pedidos: um post fixado chama o número de "suporte".
- [ ] Horário de fechamento.
- [ ] Conferir com o dono a lista de adicionais e valores (veio do Brendi; "Onion Rings" voltou em 27/12/2026).
- [ ] Preço de combo: hoje o "Monte seu combo" só soma os preços do cardápio.
- [ ] Taxa de entrega: o Brendi mostra R$ 4 até 6 km, Tabicun R$ 6 ou R$ 8, Ipuca R$ 15, Professor Souza e Córrego da Luz R$ 20. O site ainda não soma; confirmar antes.
- [ ] Descrição do Egg Cheddar Burguer da linha X Frango (no Brendi o texto fala em carne, a foto mostra frango).
- [ ] Logo oficial em alta, sem o gorro de Natal (a loja usa três versões).

Em 27/12/2026 estavam esgotados no Brendi e aparecem como "Esgotado": nhoques, cachorros-quentes, Crispy Chicken, Brioche Supreme e Coca-Cola 600ml. Voltou? Apague `esgotado: true` do item.

## De onde vieram as fotos
Instagram @biju_lanches (mural, parte da capa e do carrossel, placa Diamante, logo) e cardápio da loja no Brendi (70 itens).
