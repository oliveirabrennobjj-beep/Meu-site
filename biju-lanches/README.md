# Biju Lanches

Prévia do site da Biju Lanches (Casimiro de Abreu - RJ). HTML, CSS e JavaScript puros, sem instalação.

## Como ver
Abra `index.html` com dois cliques. Depois do merge em `main`, fica em <https://oliveirabrennobjj-beep.github.io/Meu-site/biju-lanches/>.

## Onde mudar
- **Preço, nome, descrição, item esgotado, WhatsApp:** `assets/js/config.js`. Para esgotar um item, acrescente `esgotado: true`.
- **Lanches da capa e do carrossel, cor de fundo e frases:** `capa` e `destaques`, no mesmo arquivo.
- **Horário do aviso aberto/fechado:** `horario`, no mesmo arquivo. Sem hora de fechar confirmada, o site mostra "aberto" das 18:30 à meia-noite.
- **Endereço e textos de horário:** `index.html`.
- **Cores e fontes:** topo de `assets/css/styles.css`.
- **Foto de item:** `assets/img/itens/<nome>.webp` (480 x 480). Para lanche, também `assets/img/grande/<nome>.webp` (800 x 800), usada no combo.
- **Foto de cada categoria do cardápio:** `assets/img/cat/<id>.webp`, ligada por `foto: true` no `config.js`.
- **Demonstração sem chamar a loja:** `previa: true` no `config.js`.

## Pendências com a loja
- [ ] Confirmar se o (22) 99935-0199 recebe pedidos: um post fixado chama o número de "suporte".
- [ ] Horário de fechamento.
- [ ] Lista de adicionais e valores.
- [ ] Preço de combo: hoje o "Monte seu combo" só soma os preços do cardápio.
- [ ] Taxa e bairros de entrega.
- [ ] Descrição do Egg Cheddar Burguer da linha X Frango (no Brendi o texto fala em carne, a foto mostra frango).
- [ ] Logo oficial em alta, sem o gorro de Natal (a loja usa três versões).

Itens esgotados em 26/12/2026 ficaram fora: Crispy Chicken, Brioche Supreme, Nhoques, Onion Rings e cachorros-quentes.

## De onde vieram as fotos
Instagram @biju_lanches (mural, parte da capa e do carrossel, placa Diamante, logo) e cardápio da loja no Brendi (57 itens).
