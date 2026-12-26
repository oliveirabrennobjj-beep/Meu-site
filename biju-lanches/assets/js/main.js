(function () {
  "use strict";
  var S = window.SITE, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var brl = function (v) { return "R$ " + v.toFixed(2).replace(".", ","); };
  var ic = function (n) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var porId = {};
  S.cardapio.forEach(function (c) { c.itens.forEach(function (i) { porId[i.f] = i; i.cat = c.nome; }); });
  var zap = function (t) { return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(t); };

  /* links de WhatsApp */
  $$("[data-zap]").forEach(function (a) { a.href = zap(S.mensagem); a.target = "_blank"; a.rel = "noopener"; });
  if (S.previa) document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href*="wa.me"]');
    if (a) { e.preventDefault(); e.stopPropagation(); $("#sacola").close(); avisar("Prévia do site: no ar, este botão abre o WhatsApp da loja."); }
  }, true);

  /* cardápio */
  var atual = S.cardapio[0].id;
  $("#prateleira").innerHTML = S.cardapio.map(function (c) {
    return '<li><a href="#cardapio" data-cat="' + c.id + '"><img src="assets/img/cat/' + c.id + '.webp" width="240" height="200" alt="">' + c.nome + "</a></li>";
  }).join("");
  $("#abas").innerHTML = S.cardapio.map(function (c) {
    return '<button type="button" role="tab" id="aba-' + c.id + '" aria-controls="painel" data-aba="' + c.id + '">' + c.nome + "</button>";
  }).join("");

  function mostrar(id) {
    atual = id;
    var c = S.cardapio.filter(function (x) { return x.id === id; })[0];
    $$("[data-aba]").forEach(function (b) {
      var on = b.dataset.aba === id;
      b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1;
      if (on) { var p = b.parentNode; p.scrollTo({ left: b.offsetLeft - (p.clientWidth - b.offsetWidth) / 2, behavior: "smooth" }); }
    });
    $("#painel").setAttribute("aria-labelledby", "aba-" + id);
    var ul = $("#itens");
    ul.className = "itens" + (id === "bebidas" ? " itens-bebidas" : "");
    ul.innerHTML = c.itens.map(function (i) {
      return '<li class="item' + (i.esgotado ? " esgotado" : "") + '"><div class="item-foto"><img src="assets/img/itens/' + i.f + '.webp" width="480" height="480" loading="lazy" alt="">' +
        (i.selo ? '<span class="selo">' + i.selo + "</span>" : "") + '</div><div class="item-texto"><h3>' + i.n + "</h3>" + (i.d ? "<p>" + i.d + "</p>" : "") +
        '<div class="item-pe"><strong class="preco">' + brl(i.p) + "</strong>" + (i.esgotado ? "<span>Esgotado</span>" : controle(i)) + "</div></div></li>";
    }).join("");
  }
  function controle(i) {
    return '<span class="controle" data-controle="' + i.f + '">' + miolo(i) + "</span>";
  }
  function miolo(i) {
    var q = sacola[i.f] || 0;
    return (q ? '<button type="button" class="redondo" data-menos="' + i.f + '" aria-label="Tirar um ' + i.n + '">' + ic("minus") + "</button><b>" + q + "</b>" : "") +
      '<button type="button" class="redondo cheio" data-add="' + i.f + '" aria-label="Pôr ' + i.n + ' na sacola">' + ic("plus") + "</button>";
  }

  /* sacola */
  var sacola = {};
  try { var g = JSON.parse(localStorage.getItem("biju-sacola")) || {}; Object.keys(g).forEach(function (k) { if (porId[k] && !porId[k].esgotado && g[k] > 0) sacola[k] = Math.min(99, g[k] | 0); }); } catch (e) {}
  var qtd = function () { return Object.keys(sacola).reduce(function (s, k) { return s + sacola[k]; }, 0); };
  var soma = function () { return Object.keys(sacola).reduce(function (s, k) { return s + sacola[k] * porId[k].p; }, 0); };

  function mudar(id, d) {
    var q = Math.min(99, (sacola[id] || 0) + d);
    if (q > 0) sacola[id] = q; else delete sacola[id];
    try { localStorage.setItem("biju-sacola", JSON.stringify(sacola)); } catch (e) {}
    pintar();
  }
  function pintar() {
    var q = qtd(), ids = Object.keys(sacola);
    $$("[data-conta]").forEach(function (b) { b.hidden = !q; b.textContent = q; });
    $(".barra").hidden = !q; document.body.classList.toggle("tem-pedido", !!q); $(".flutua").classList.toggle("on", !!q || scrollY > innerHeight * .7);
    $("[data-barra-texto]").textContent = "Ver sacola (" + q + ")";
    $("[data-barra-total]").textContent = brl(soma());
    $$("[data-controle]").forEach(function (c) { c.innerHTML = miolo(porId[c.dataset.controle]); });
    $("#vazia").hidden = !!q; $("#campos").hidden = !q; $("#sacola-pe").hidden = !q;
    $("#total").textContent = brl(soma());
    $("#linhas").innerHTML = ids.map(function (k) {
      var i = porId[k];
      return '<li><img src="assets/img/itens/' + k + '.webp" width="64" height="64" alt=""><div><strong>' + i.n + "</strong><small>" + i.cat + "</small><span>" + brl(i.p * sacola[k]) + '</span></div><span class="controle" data-controle="' + k + '">' + miolo(i) + "</span></li>";
    }).join("");
    link();
  }
  function link() {
    var v = function (s) { return $(s).value.trim(); };
    var t = ["Olá, Biju Lanches! Quero fazer este pedido:", ""];
    Object.keys(sacola).forEach(function (k) { var i = porId[k]; t.push(sacola[k] + "x " + i.n + (i.f === "egg-cheddar-frango" ? " (frango)" : "") + " - " + brl(i.p * sacola[k])); });
    t.push("", "*Total: " + brl(soma()) + "*");
    if (v("#c-nome")) t.push("", "Nome: " + v("#c-nome"));
    if (v("#c-end")) t.push("Endereço: " + v("#c-end"));
    if (v("#c-obs")) t.push("Observação: " + v("#c-obs"));
    var a = $("#enviar"); a.href = zap(t.join("\n")); a.target = "_blank"; a.rel = "noopener";
  }
  var relogio;
  function avisar(t) { var a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(relogio); relogio = setTimeout(function () { a.classList.remove("on"); }, 2600); }

  var dlg = $("#sacola");
  document.addEventListener("click", function (e) {
    var b;
    if ((b = e.target.closest("[data-add], [data-menos]"))) {
      var add = b.hasAttribute("data-add"), id = add ? b.dataset.add : b.dataset.menos, dentro = b.closest("[data-controle]"), naSacola = dlg.contains(b);
      mudar(id, add ? 1 : -1);
      if (add && !naSacola) avisar(porId[id].n + " na sacola");
      /* o botão foi redesenhado: devolve o foco para quem usa teclado */
      if (dentro) {
        var raiz = naSacola ? dlg : document.getElementById("itens");
        var alvo = raiz.querySelector((add ? "[data-add=" : "[data-menos=") + '"' + id + '"]') || raiz.querySelector('[data-add="' + id + '"]') || (naSacola && dlg.querySelector(".redondo"));
        if (alvo) alvo.focus({ preventScroll: true });
      }
    } else if ((b = e.target.closest("[data-cat]"))) mostrar(b.dataset.cat);
    else if ((b = e.target.closest("[data-aba]"))) {
      mostrar(b.dataset.aba);
      var y = $("#painel").getBoundingClientRect().top;
      if (y < 0) $("#cardapio").querySelector(".abas-fundo").scrollIntoView();
    } else if (e.target.closest("[data-abrir-sacola]")) { pintar(); dlg.showModal(); }
    else if (e.target === dlg) dlg.close();
  });
  $("#ir-cardapio").addEventListener("click", function () { dlg.close(); $("#cardapio").scrollIntoView(); });
  ["#c-nome", "#c-end", "#c-obs"].forEach(function (s) { $(s).addEventListener("input", link); });
  $("#abas").addEventListener("keydown", function (e) {
    var n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!n) return;
    e.preventDefault();
    var ids = S.cardapio.map(function (c) { return c.id; }), k = ids[(ids.indexOf(atual) + n + ids.length) % ids.length];
    mostrar(k); $("#aba-" + k).focus();
  });

  /* topo escurece ao rolar, e as peças entram uma vez */
  var topo = $("#topo"), rolar = function () { topo.classList.toggle("solido", scrollY > 24); $(".flutua").classList.toggle("on", scrollY > innerHeight * .7 || !!qtd()); };
  addEventListener("scroll", rolar, { passive: true }); rolar();
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("visto"); io.unobserve(x.target); } }); }, { threshold: .25 });
    $$("[data-ver]").forEach(function (n) { io.observe(n); });
  } else $$("[data-ver]").forEach(function (n) { n.classList.add("visto"); });

  mostrar(atual); pintar();
})();
