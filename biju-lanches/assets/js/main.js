(function () {
  "use strict";
  var S = window.SITE, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* um formato só no site inteiro: "R$ 17", "R$ 2,50", "R$ 1.040" */
  var brl = function (v) { var c = Math.round(v * 100); return "R$ " + (c % 100 ? (c / 100).toFixed(2).replace(".", ",") : String(c / 100)).replace(/(\d)(?=\d{3}(,|$))/, "$1."); };
  var ic = function (n) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var limpo = function (t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/mucarela|muzarela|mozarela/g, "mussarela"); };
  /* versão nova em teste: N(3) = a mudança 3 está ligada */
  var N = function (n) { return (window.NOVA || []).indexOf(n) >= 0; };
  if (N(9)) S.cardapio.forEach(function (c) { c.itens = c.itens.filter(function (i) { return S.nova.tirar.indexOf(i.f) < 0; }); c.itens.forEach(function (i) { i.d = i.d || S.nova.d[i.f] || ""; }); });
  var foto = function (f) { return "assets/img/" + (N(1) ? "marrom/" : "itens/") + f + ".webp"; };
  var porId = {}, cat = {};
  S.cardapio.forEach(function (c) { cat[c.id] = c; c.itens.forEach(function (i) { porId[i.f] = i; i.cat = c.nome; }); });
  var palco = function (f, sizes, extra) {
    return '<img src="assets/img/palco/' + f + '-900.webp" srcset="assets/img/palco/' + f + '-560.webp 560w, assets/img/palco/' + f + '-900.webp 900w" sizes="' + sizes + '" alt="' + porId[f].n + '" ' + (extra || "") + ">";
  };
  var zap = function (t) { return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(t); };

  /* aberto ou fechado, no horário de Brasília. Para mostrar o site: ?loja=aberta ou ?loja=fechada no fim do link */
  var NOMES = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"], H = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"].map(function (d) { return S.horario[d]; });
  var forcar = (location.search.match(/[?&]loja=(aberta|fechada)/) || [])[1];
  function loja() {
    var p = {}; new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var hora = p.hour + ":" + p.minute, dia = function (n) { return new Date(Date.UTC(+p.year, p.month - 1, +p.day + n)); };
    var turno = function (n) { var d = dia(n); return S.folgas.indexOf(d.toISOString().slice(0, 10)) < 0 && H[d.getUTCDay()]; };
    var vira = function (t) { return t && t[1] && t[1] <= t[0]; }; /* fecha depois da meia-noite */
    var hoje = turno(0), ontem = turno(-1), madruga = vira(ontem) && hora < ontem[1];
    var aberta = !!(madruga || (hoje && hora >= hoje[0] && (!hoje[1] || vira(hoje) || hora < hoje[1])));
    var antes = !aberta && !!hoje && hora < hoje[0]; /* dia de abrir, ainda cedo: já aceita pedido */
    if (forcar) { aberta = forcar === "aberta"; antes = false; }
    var n = antes ? 0 : 1; while (!turno(n) && n < 60) n++;
    var d = dia(n).getUTCDay(), t = (madruga ? ontem : hoje) || [];
    return { aberta: aberta, antes: antes, vende: aberta || antes, ate: t[1], desde: t[0], abre: (turno(n) || [""])[0], curto: n > 1 ? NOMES[d] : n ? "amanhã" : "hoje", quando: n > 6 ? "dia " + dia(n).toISOString().slice(5, 10).split("-").reverse().join("/") : n > 1 ? NOMES[d] + (d % 6 ? "-feira" : "") : n ? "amanhã" : "hoje" };
  }
  /* "terça a domingo, a partir das 18:30": junta os dias seguidos com o mesmo horário */
  var FUNCIONA = (function () {
    var g = []; [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
      if (!H[d]) { g.push(null); return; } var t = H[d][1] ? "das " + H[d][0] + " às " + H[d][1] : "a partir das " + H[d][0], u = g[g.length - 1];
      if (u && u.t === t) u.b = NOMES[d]; else g.push({ a: NOMES[d], t: t });
    });
    return g.filter(Boolean).map(function (x) { return x.a + (x.b ? " a " + x.b : "") + ", " + x.t; }).join("; ");
  })();
  var L = loja();
  function status() {
    var vendia = L.vende; L = loja();
    if (vendia && !L.vende && $("#sacola").open) L.vende = true; /* não corta quem já está fechando o pedido */
    var e = $("#status"); e.className = "status " + (L.aberta ? "sim" : "nao");
    e.innerHTML = L.antes ? "<em>abre <i>às </i>" + L.abre + "</em>" : (L.aberta ? "aberto" : "fechado") + "<span>" + (L.aberta ? (L.ate ? "até " + L.ate : L.desde ? "desde " + L.desde : "") : "abre " + L.curto + ", " + L.abre) + "</span>";
    $("#quando").innerHTML = L.antes ? "<strong>A loja abre hoje às " + L.abre + ".</strong> Seu pedido é preparado a partir dessa hora." : "<strong>Funcionamento:</strong> " + FUNCIONA + ".";
    document.body.classList.toggle("loja-fechada", !L.vende);
    if (N(6)) { var s = $("#selo-hora"); s.className = L.aberta ? "sim" : ""; s.textContent = L.aberta ? "Aberto agora" : L.antes ? "Abre às " + L.abre : "Fechado agora"; }
    $$("[data-abre-quando]").forEach(function (x) { x.textContent = "Abrimos " + L.quando + ", a partir das " + L.abre + "."; });
    if (L.vende && !vendia && $("#carga.fechada")) $("#ver-cardapio").click();
  }
  if (N(6)) {
    $(".base").insertAdjacentHTML("afterend", '<ul class="selos"><li id="selo-hora"></li><li>Só delivery</li><li><a href="#loja">' + ic("estrela") + S.loja.nota + ' no Google</a></li><li>Taxa: a loja confirma no WhatsApp</li></ul>');
    $("#trios").insertAdjacentHTML("afterend", '<a class="forca" href="#loja" aria-label="Ver as avaliações da loja"><span><b>' + ic("estrela") + S.loja.nota + "</b>" + S.loja.avaliacoes + ' avaliações no Google</span><span><b>4.318</b>pedidos analisados</span><span><b>+5 mil</b>pessoas no Instagram</span></a>');
  }
  if (N(4)) $(".zap").innerHTML = '<img src="assets/img/zap-creme.webp" width="156" height="156" alt="">';
  if (N(4)) ["#enviar", ".fala"].forEach(function (q) { var a = $(q); a.classList.add("zapbar"); a.setAttribute("aria-label", "Pedir no WhatsApp"); a.innerHTML = '<img class="face" src="assets/img/pedir-zap.webp" width="1440" height="180" alt=""><img class="marca" src="assets/img/logo-320.webp" width="320" height="320" alt="">'; });
  status(); setInterval(status, 30000);
  $$("[data-loja]").forEach(function (x) { x.textContent = S.loja[x.dataset.loja]; });
  if (S.loja.historia) { $("#historia").textContent = S.loja.historia; $("#historia").hidden = false; }
  $$("[data-funciona]").forEach(function (x) { x.textContent = x.dataset.funciona === "Maiuscula" ? FUNCIONA.charAt(0).toUpperCase() + FUNCIONA.slice(1) : FUNCIONA; });
  /* fechada: dá para olhar o cardápio, mas nenhum botão de pedido funciona */
  document.addEventListener("click", function (e) {
    if (L.vende || !e.target.closest('[data-add], [data-menos], [data-abrir-sacola], #fechar, #enviar, a[href*="wa.me"]')) return;
    e.preventDefault(); e.stopPropagation(); avisar("Estamos fechados. Abrimos " + L.quando + ", a partir das " + L.abre + ".");
  }, true);

  /* abertura: a logo aparece e a tela abre ao meio, uma vez por visita. Com a loja fechada, a tela para no aviso */
  (function () {
    var c = $("#carga"), l = c.querySelector("img"), raiz = document.documentElement, visto, foi;
    function abrir() { c.classList.add("abre"); raiz.classList.add("pronto"); setTimeout(function () { c.remove(); }, calmo ? 0 : 700); }
    if (!L.vende) {
      c.classList.add("logo", "fechada"); raiz.classList.add("travada"); c.setAttribute("role", "dialog"); c.setAttribute("aria-modal", "true"); c.setAttribute("aria-labelledby", "t-fechada"); c.removeAttribute("aria-hidden");
      $("#fechada").hidden = false; c.tabIndex = -1; c.focus({ preventScroll: true });
      $("#ver-cardapio").addEventListener("click", function () { raiz.classList.remove("travada"); abrir(); });
      c.addEventListener("keydown", function (e) { if (e.key === "Tab") { e.preventDefault(); $("#ver-cardapio").focus(); } if (e.key === "Escape") $("#ver-cardapio").click(); });
      return;
    }
    try { visto = sessionStorage.getItem("biju-carga"); sessionStorage.setItem("biju-carga", "1"); } catch (e) {}
    if (calmo || visto) { c.remove(); raiz.classList.add("pronto"); return; }
    function vai() { if (foi) return; foi = true; c.classList.add("logo"); setTimeout(abrir, performance.now() > 1200 ? 200 : 650); /* internet lenta: não segura mais ninguém */ }
    if (l.complete) vai(); else { l.onload = l.onerror = vai; setTimeout(vai, 900); }
  })();

  /* entrega: só mostra número que a loja confirmou */
  (function () {
    var e = S.entrega, d = [["Quando", FUNCIONA.charAt(0).toUpperCase() + FUNCIONA.slice(1)], ["Como", "Só delivery, sem retirada no local"], ["Onde", e.bairros || (N(3) ? "Casimiro de Abreu<small>A loja confirma na conversa se chega no seu bairro.</small>" : "Casimiro de Abreu. A loja confirma na conversa se chega no seu bairro")], ["Taxa", e.taxa || (N(3) ? "A loja confirma no WhatsApp" : "A loja confirma na conversa, antes de sair")]];
    if (e.tempo) d.push(["Tempo", e.tempo]); if (e.minimo) d.push(["Pedido mínimo", e.minimo]);
    d.push(["Pagamento", "Pix, dinheiro, débito ou crédito" + (N(3) ? " na entrega" : ", na hora da entrega")]);
    $("#entrega-dados").innerHTML = d.map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + x[1] + "</dd></div>"; }).join("");
  })();

  /* links de WhatsApp */
  $$("[data-zap]").forEach(function (a) { a.href = zap(S.mensagem); a.target = "_blank"; a.rel = "noopener"; });
  /* "previa" no fim do link faz o mesmo que previa: true: os links de mostrar ao dono não chamam a loja */
  if (S.previa || /[?&]previa\b/.test(location.search)) document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href*="wa.me"]');
    if (a) { e.preventDefault(); e.stopPropagation(); $("#sacola").close(); avisar("Prévia do site: no ar, este botão abre o WhatsApp da loja."); }
  }, true);

  /* topo: banners que passam sozinhos ou no dedo. A rolagem é a do próprio navegador, sem conta em JavaScript a cada quadro */
  var fila = $("#banners"), pontos = $("#pontos"), nBan = 0, atual = 0, passoW = 1, quieto = 0, vista = true, quadro = 0, assenta;
  var valor = function (v) { return '<b class="valor"><i>R$</i>' + brl(v).slice(3).replace(/,(\d+)/, "<sup>,$1</sup>") + "</b>"; };
  function banner(b, k) {
    var i = porId[b.f];
    return '<li class="banner b-' + b.cor + '" data-add="' + b.f + '"' + (k < 0 ? ' aria-hidden="true" inert' : "") + ">" + palco(b.f, "(min-width: 900px) 42vw, 60vw", (k ? 'loading="lazy" ' : 'fetchpriority="high" ') + 'decoding="async"') +
      '<div><h2>' + i.n + "</h2><p>" + i.d + "</p>" + valor(i.p) + '<button class="bt" type="button" data-add="' + b.f + '">Pedir agora</button></div></li>';
  }
  function vitrine() {
    var l = S.vitrine.filter(function (b) { return !porId[b.f].esgotado; }).slice(0, 6); nBan = l.length; atual = 0; $("#vitrine").hidden = pontos.hidden = !nBan; if (!nBan) return;
    fila.innerHTML = l.map(banner).join("") + (nBan > 1 ? banner(l[0], -1) : ""); /* o primeiro repete no fim: a volta não tem corte */
    pontos.innerHTML = nBan > 1 ? l.map(function (b, k) { return '<button type="button" data-ponto="' + k + '" aria-label="Ver ' + porId[b.f].n + '"' + (k ? "" : ' aria-current="true"') + "><i></i></button>"; }).join("") : "";
    mede(); fila.scrollLeft = 0;
  }
  function mede() { var c = fila.children; if (c.length) passoW = c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : 1; }
  function vai(k, seco) { fila.scrollTo({ left: k * passoW, behavior: seco || calmo ? "instant" : "smooth" }); }
  function marca() {
    quadro = 0; var k = Math.round(fila.scrollLeft / passoW), p = k % nBan; if (p !== atual) { atual = p; [].forEach.call(pontos.children, function (b, j) { if (j === p) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); }
    clearTimeout(assenta); assenta = setTimeout(function () { if (fila.scrollLeft >= nBan * passoW - 2) vai(0, true); }, 90);
  }
  function passar(d) { var k = Math.round(fila.scrollLeft / passoW) + d; if (k < 0) { vai(nBan, true); k = nBan - 1; } vai(k); }
  fila.addEventListener("scroll", function () { if (!quadro) quadro = requestAnimationFrame(marca); }, { passive: true });
  ["touchstart", "pointerdown", "focusin", "wheel"].forEach(function (n) { $("#vitrine").addEventListener(n, function () { quieto = Date.now() + 9000; }, { passive: true }); });
  $("#vitrine").addEventListener("mouseenter", function () { quieto = Infinity; }); $("#vitrine").addEventListener("mouseleave", function () { quieto = Date.now() + 2500; });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { vista = e[0].isIntersecting; }, { threshold: .6 }).observe(fila);
  addEventListener("resize", function () { var k = atual; mede(); vai(k, true); });
  if (!calmo) setInterval(function () { if (vista && nBan > 1 && !document.hidden && Date.now() > quieto && !$("dialog[open]") && !$("#carga")) passar(1); }, 4500);

  /* trios e box: o que vem em cada um, sem precisar abrir */
  function combos() {
    var tem = function (id) { return cat[id].itens.filter(function (i) { return !i.esgotado; }); }, t = tem("trios"), x = tem("box");
    $("#lista-trios").innerHTML = t.map(function (i) { return '<li class="trio" data-add="' + i.f + '"><img src="assets/img/palco/' + i.f + '.webp" width="630" height="448" loading="lazy" decoding="async" alt="">' + valor(i.p) + "<div><h3>" + i.n + "</h3><ul>" + i.vem.map(function (v) { return "<li>" + v + "</li>"; }).join("") + '</ul></div><button class="bt" type="button" data-add="' + i.f + '" aria-label="Pedir ' + i.n + '">Pedir</button></li>'; }).join("");
    $("#lista-box").innerHTML = x.map(function (i) { return '<li class="caixa" data-add="' + i.f + '"><img src="assets/img/itens/' + i.f + '.webp" width="480" height="480" loading="lazy" decoding="async" alt=""><h3>' + i.n + "</h3><ul>" + i.vem.map(function (v) { return "<li>" + v + "</li>"; }).join("") + '</ul><button class="bt" type="button" data-add="' + i.f + '" aria-label="Pedir ' + i.n + ", " + brl(i.p) + '">' + brl(i.p) + ic("plus") + "</button></li>"; }).join("");
    $("#trios").hidden = !t.length; $("#box").hidden = !x.length;
  }
  vitrine(); combos();

  /* letreiro com preços do cardápio */
  function letreiro() {
    var t = S.cardapio.map(function (c) { return c.itens.filter(function (i) { return !i.esgotado; }).slice(0, 2); }).reduce(function (a, b) { return a.concat(b); }, [])
      .map(function (i) { return "<span>" + i.n + " <b>" + brl(i.p) + "</b></span>"; }).join("");
    $("#letreiro").innerHTML = t + t;
  }
  letreiro();
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { $("#letreiro").style.animationPlayState = e[e.length - 1].isIntersecting ? "" : "paused"; }).observe($(".letreiro"));

  /* sacola: cada linha tem lanche (f), quantidade (q) e adicionais (a). Fica guardada no celular por S.guardarMinutos */
  var esc = function (t) { return t.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var CHAVE = "biju-pedido", CAMPOS = ["nome", "rua", "bairro", "num", "ref", "troco", "obs"], pedido = [], aberta = 0, serie = 0, voltou = 0, bairroAuto = false; /* bairroAuto: o bairro veio da rua escolhida na lista */
  var adic = {}; S.adicionais.forEach(function (g) { g.itens.forEach(function (a) { adic[a.id] = a; }); });
  var campo = function (n) { return $("#c-" + n); }, val = function (n) { return campo(n).value.trim(); };
  var pag = function () { var r = $("[name=pag]:checked"); return r ? r.value : ""; };
  /* troco: aceita "100", "100,00", "R$ 100" e "1.000". null = vazio, NaN = não é valor */
  var valorTroco = function () {
    var t = pag() === "Dinheiro" ? val("troco").replace(/r\$|reais|\s/gi, "") : ""; if (!t) return null;
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) t = t.replace(/\./g, "");
    return /^\d+([.,]\d{1,2})?$/.test(t) ? +t.replace(",", ".") : NaN;
  };
  function nova(f, q, a) { return { k: ++serie, f: f, q: q, a: a || {} }; }
  function aceita(f) { return S.adicionais.length && S.semAdicional.indexOf(f) < 0 && !semNaCategoria(f); }
  function semNaCategoria(f) { return S.cardapio.some(function (c) { return S.semAdicional.indexOf(c.id) >= 0 && c.itens.indexOf(porId[f]) >= 0; }); }
  var nAdic = function (l) { return Object.keys(l.a).reduce(function (s, x) { return s + l.a[x]; }, 0); };
  var preco = function (l) { return l.q * (porId[l.f].p + Object.keys(l.a).reduce(function (s, x) { return s + l.a[x] * adic[x].p; }, 0)); };
  var adicionados = function (l) { return Object.keys(l.a).map(function (x) { return (l.a[x] > 1 ? l.a[x] + "x " : "") + adic[x].n; }); };
  var listaAdic = function (l) { return adicionados(l).join(", "); };
  var qtd = function () { return pedido.reduce(function (s, l) { return s + l.q; }, 0); };
  var soma = function () { return pedido.reduce(function (s, l) { return s + preco(l); }, 0); };
  var linhaDe = function (k) { return pedido.filter(function (l) { return l.k === +k; })[0]; };

  function guardar() {
    var d = {}; CAMPOS.forEach(function (n) { d[n] = campo(n).value; }); d.pag = pag(); d.auto = bairroAuto;
    try {
      if (!pedido.length && !CAMPOS.some(function (n) { return d[n]; })) localStorage.removeItem(CHAVE);
      else localStorage.setItem(CHAVE, JSON.stringify({ t: Date.now(), l: pedido.map(function (l) { return { f: l.f, q: l.q, a: l.a }; }), d: d }));
    } catch (e) {}
  }
  (function () {
    try {
      localStorage.removeItem("biju-sacola");
      var g = JSON.parse(localStorage.getItem(CHAVE)); if (!g) return;
      if (Date.now() - g.t > S.guardarMinutos * 60000) return localStorage.removeItem(CHAVE);
      g.l.forEach(function (x) {
        if (!porId[x.f] || porId[x.f].esgotado || !(x.q > 0)) return;
        var a = {}; if (aceita(x.f)) Object.keys(x.a || {}).forEach(function (i) { if (adic[i] && x.a[i] > 0) a[i] = Math.min(S.maxAdicionais, x.a[i] | 0); });
        pedido.push(nova(x.f, Math.min(99, x.q | 0), a));
      });
      CAMPOS.forEach(function (n) { campo(n).value = g.d[n] || ""; });
      $$("[name=pag]").forEach(function (r) { r.checked = r.value === g.d.pag; }); bairroAuto = !!g.d.auto;
      voltou = qtd();
    } catch (e) {}
  })();
  /* os 50 minutos contam a partir da hora em que o cliente sai */
  document.addEventListener("visibilitychange", function () { if (document.hidden) guardar(); });
  addEventListener("pagehide", guardar);

  function miolo(i) {
    var q = pedido.reduce(function (s, l) { return s + (l.f === i.f ? l.q : 0); }, 0);
    return (q ? '<button type="button" class="quad" data-menos="' + i.f + '" aria-label="Tirar um ' + i.n + '">' + ic("minus") + "</button><b>" + q + "</b>" : "") +
      '<button type="button" class="quad mais" data-add="' + i.f + '" aria-label="Pôr ' + i.n + ' na sacola">' + ic("plus") + "</button>";
  }
  var controle = function (i) { return '<span class="controle" data-controle="' + i.f + '">' + miolo(i) + "</span>"; };
  function tirar(l, d) { l.q = Math.min(99, l.q + d); if (l.q < 1) pedido.splice(pedido.indexOf(l), 1); }
  function mudar(f, d) { /* no cardápio: soma na linha sem adicional; tira dela primeiro */
    var minhas = pedido.filter(function (l) { return l.f === f; }), pura = minhas.filter(function (l) { return !nAdic(l); })[0];
    if (d > 0 && !pura) pedido.push(nova(f, 1)); else if (pura || minhas.length) tirar(pura || minhas[minhas.length - 1], d);
    guardar(); pintar();
  }
  function grupos(l) { /* serve para a tela rápida (k 0) e para a sacola */
    var n = nAdic(l), nome = porId[l.f].n;
    return S.adicionais.map(function (g) {
      return "<h4>" + g.grupo + "</h4><ul>" + g.itens.map(function (a) {
        var q = l.a[a.id] || 0, d = ' data-adic="' + a.id + '" data-de="' + l.k + '"';
        return "<li><span>" + a.n + "<small>+ " + brl(a.p) + '</small></span><span class="controle">' + (q ? '<button type="button" class="quad" data-d="-1"' + d + ' aria-label="Tirar ' + a.n + '">' + ic("minus") + "</button><b>" + q + "</b>" : "") +
          '<button type="button" class="quad mais" data-d="1"' + d + (n >= S.maxAdicionais ? " disabled" : "") + ' aria-label="Pôr ' + a.n + " no " + nome + '">' + ic("plus") + "</button></span></li>";
      }).join("") + "</ul>";
    }).join("") + (n >= S.maxAdicionais ? "<p>A loja aceita até " + S.maxAdicionais + " adicionais por lanche.</p>" : "");
  }
  function painel(l) {
    return '<div class="adic" id="adic-' + l.k + '">' + (l.q > 1 ? "<p>Vale para os " + l.q + ' desta linha. <button type="button" data-separar="' + l.k + '">Mudar só um</button></p>' : "") + grupos(l) + "</div>";
  }
  /* tela rápida: abre no "+" do lanche, com adicionais e quantidade, antes de ir para a sacola */
  var escolha = $("#escolha"), novo = null;
  function escolher(f) {
    novo = { k: 0, f: f, q: 1, a: {} }; var i = porId[f];
    $("#e-foto").src = foto(f); $("#e-nome").textContent = i.n; $("#e-desc").textContent = i.d; $("#e-preco").textContent = brl(i.p);
    pintarEscolha(); escolha.showModal(); $("#e-corpo").scrollTop = 0; $("#e-add").focus({ preventScroll: true });
  }
  function pintarEscolha() { $("#e-adic").innerHTML = grupos(novo); $("#e-q").textContent = novo.q; $("#e-menos").disabled = novo.q < 2; $("#e-add").textContent = "Adicionar " + brl(preco(novo)); }
  $("#e-menos").addEventListener("click", function () { novo.q = Math.max(1, novo.q - 1); pintarEscolha(); });
  $("#e-mais").addEventListener("click", function () { novo.q = Math.min(99, novo.q + 1); pintarEscolha(); });
  $("#e-add").addEventListener("click", function () {
    if (porId[novo.f].esgotado) { escolha.close(); return avisar(porId[novo.f].n + " acabou agora."); }
    var chave = function (l) { return l.f + JSON.stringify(Object.keys(l.a).sort().map(function (x) { return [x, l.a[x]]; })); };
    var igual = pedido.filter(function (l) { return chave(l) === chave(novo); })[0];
    if (igual) igual.q = Math.min(99, igual.q + novo.q); else pedido.push(nova(novo.f, novo.q, novo.a));
    guardar(); pintar(); escolha.close(); avisar((novo.q > 1 ? novo.q + " " : "") + porId[novo.f].n + " na sacola");
  });
  function pintar() {
    var q = qtd(), corpo = $(".sacola-corpo"), rola = corpo.scrollTop;
    $("[data-conta]").textContent = q; $(".abre-sacola").classList.toggle("tem", !!q);
    $(".barra").hidden = !q; document.body.classList.toggle("tem-pedido", !!q);
    $("[data-barra-texto]").textContent = "Ver sacola, " + q + (q > 1 ? " itens" : " item");
    $("[data-barra-total]").textContent = brl(soma());
    $$("[data-controle]").forEach(function (c) { c.innerHTML = miolo(porId[c.dataset.controle]); });
    $("#vazia").hidden = !!q; $("#campos").hidden = $("#apagar").hidden = !q; $("#sacola-pe").hidden = !q;
    $("#total").textContent = brl(soma());
    $("#linhas").innerHTML = pedido.map(function (l) {
      var i = porId[l.f], n = nAdic(l), ab = aberta === l.k;
      return '<li' + (i.esgotado ? ' class="acabou"' : "") + '><img src="' + foto(l.f) + '" width="64" height="64" alt=""><div><strong>' + i.n + "</strong><small>" + (i.esgotado ? "Acabou. Tire da sacola" : n ? (l.q > 1 ? "cada um com " : "com ") + listaAdic(l) : i.cat) + "</small><span>" + brl(preco(l)) + '</span></div><span class="controle"><button type="button" class="quad" data-lin="' + l.k + '" data-d="-1" aria-label="Tirar um ' + i.n + '">' + ic("minus") + "</button><b>" + l.q + '</b><button type="button" class="quad mais" data-lin="' + l.k + '" data-d="1" aria-label="Mais um ' + i.n + '">' + ic("plus") + "</button></span>" +
        (aceita(l.f) ? '<button type="button" class="abre-adic" data-abre="' + l.k + '" aria-expanded="' + ab + '" aria-controls="adic-' + l.k + '">' + (ab ? "Pronto" : n ? "Mudar adicionais" : "Pôr adicionais") + "</button>" + (ab ? painel(l) : "") : "") + "</li>";
    }).join("");
    var u = q ? [] : ultimo(); $("#repetir").hidden = !u.length;
    $("#repetir span").textContent = u.map(function (x) { return x.q + " " + porId[x.f].n; }).join(", ");
    junto(); corpo.scrollTop = rola; link();
  }
  function ultimo() { /* só os itens do último pedido enviado, sem nome nem endereço */
    try { return (JSON.parse(localStorage.getItem("biju-ultimo")) || []).filter(function (x) { return porId[x.f] && !porId[x.f].esgotado; }); } catch (e) { return []; }
  }
  $("#repetir").addEventListener("click", function () { pedido = ultimo().map(function (x) { return nova(x.f, x.q, x.a || {}); }); guardar(); pintar(); $("#t-sacola").scrollIntoView(); });
  /* faixa que arrasta para o lado: tudo que dá para somar ao pedido. O que ainda falta (bebida ou porção) vem na frente */
  var faixa = $("#junto ul"), trilho = $(".trilho");
  function junto() {
    var tem = {}, dentro = {}; pedido.forEach(function (l) { dentro[l.f] = 1; S.cardapio.forEach(function (c) { if (c.itens.indexOf(porId[l.f]) >= 0) tem[c.id] = 1; }); });
    if (tem.trios) tem.porcoes = tem.bebidas = 1; if (tem.box) tem.porcoes = 1;
    var op = S.levaJunto.filter(function (f) { return porId[f] && !porId[f].esgotado && !dentro[f]; }), ja = function (f) { return S.cardapio.some(function (c) { return tem[c.id] && c.itens.indexOf(porId[f]) >= 0; }); };
    op = op.filter(function (f) { return !ja(f); }).concat(op.filter(ja));
    var x = faixa.scrollLeft; $("#junto").hidden = !pedido.length || !op.length;
    faixa.innerHTML = op.map(function (f) { var i = porId[f]; return '<li><button type="button" data-add="' + f + '"><img src="' + foto(f) + '" width="480" height="480" loading="lazy" alt=""><i>' + ic("plus") + "</i><span>" + i.n + "</span><b>" + brl(i.p) + '</b><span class="so-leitor">Pôr na sacola</span></button></li>'; }).join("");
    faixa.scrollLeft = x; barrinha();
  }
  function barrinha() {
    var t = faixa.scrollWidth, v = faixa.clientWidth, u = trilho.firstElementChild; trilho.hidden = t <= v + 2; if (!t) return;
    var w = trilho.clientWidth * v / t; u.style.width = w + "px"; u.style.transform = "translateX(" + (trilho.clientWidth - w) * faixa.scrollLeft / Math.max(1, t - v) + "px)";
  }
  faixa.addEventListener("scroll", barrinha, { passive: true }); addEventListener("resize", barrinha);
  ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach(function (n) {
    trilho.addEventListener(n, function (e) {
      if (n === "pointerdown") { trilho.setPointerCapture(e.pointerId); faixa.style.scrollSnapType = "none"; }
      if (n === "pointerup" || n === "pointercancel") { faixa.style.scrollSnapType = ""; return; }
      if (!trilho.hasPointerCapture(e.pointerId)) return;
      var r = trilho.getBoundingClientRect(), w = trilho.firstElementChild.offsetWidth; faixa.scrollLeft = (e.clientX - r.left - w / 2) / Math.max(1, r.width - w) * (faixa.scrollWidth - faixa.clientWidth);
    });
  });
  var nomeDe = function (l) { return porId[l.f].n + (l.f === "egg-cheddar-frango" ? " (frango)" : ""); };
  /* cada dado em uma linha, igual na mensagem e na notinha */
  function dados() {
    var v = valorTroco(), d = [["Nome", val("nome")], ["Endereço", val("rua")], ["Número", val("num")], ["Bairro", val("bairro")], ["Referência", val("ref")], ["Pagamento", pag() && pag() + ", na entrega"]];
    if (v) d.push(["Troco para", brl(v) + (N(7) ? ", calculado sobre o valor final com a taxa" : "")]); if (v > soma() && !N(7)) d.push(["Troco", brl(v - soma()) + ", menos a taxa de entrega"]);
    d.push(["Observação", val("obs")]);
    return d.filter(function (x) { return x[1]; });
  }
  function link() {
    var risco = "────────────", t = ["Olá, Biju Lanches! Quero fazer este pedido:", "", risco];
    pedido.forEach(function (l) {
      t.push("*" + l.q + "x " + nomeDe(l) + "*", brl(preco(l)));
      if (nAdic(l) && l.q > 1) t.push("Em cada um:");
      adicionados(l).forEach(function (x) { t.push("+ " + x); });
      t.push(risco);
    });
    if (N(7)) t.push("*SUBTOTAL (sem a taxa): " + brl(soma()) + "*", "Taxa de entrega: a loja confirma aqui na conversa"); else t.push("*TOTAL: " + brl(soma()) + "*", "Sem a taxa de entrega");
    t.push(risco, ""); dados().forEach(function (x) { t.push("*" + x[0] + ":* " + x[1]); });
    $("#troco").hidden = pag() !== "Dinheiro"; dicaTroco();
    $("#taxa").textContent = S.entrega.taxa ? "Mais a taxa de entrega: " + S.entrega.taxa + "." : N(7) ? "A loja confirma a taxa no WhatsApp." : "Sem a taxa de entrega. A loja confirma o valor na conversa.";
    var a = $("#enviar"); a.href = zap(t.join("\n")); a.target = "_blank"; a.rel = "noopener";
  }
  var cola = function (t) { return t.replace(/R\$ /g, "R$\u00a0"); }; /* o valor não quebra de linha */
  function erroTroco() {
    var v = valorTroco(); if (v === null) return "";
    if (isNaN(v)) return "No troco, escreva só o valor da nota. Exemplo: 100.";
    return v < soma() ? "Troco para " + brl(v) + " não cobre o pedido de " + brl(soma()) + ". Escreva um valor maior ou deixe vazio." : "";
  }
  function dicaTroco() { /* o erro só aparece quando a pessoa sai do campo, para não brigar com quem ainda digita */
    var p = $("#dica-troco"), v = valorTroco(), e = erroTroco(); if (e && document.activeElement === campo("troco")) e = v = null;
    p.classList.toggle("ruim", !!e); p.hidden = v === null; campo("troco").setAttribute("aria-invalid", !!e);
    if (!p.hidden) p.textContent = cola(e || (N(7) ? "Você paga com " + brl(v) + ". A loja calcula o troco sobre o valor final, com a taxa." : v > soma() ? "Seu troco: " + brl(v - soma()) + ", menos a taxa de entrega." : "É o valor certo dos lanches. Separe também o da taxa de entrega."));
  }
  function confere() { /* devolve true quando dá para fechar */
    var fim = pedido.filter(function (l) { return porId[l.f].esgotado; })[0];
    if (fim) { $("#falta").hidden = false; $("#falta").textContent = porId[fim.f].n + " acabou. Tire da sacola para fechar o pedido."; $("#t-sacola").scrollIntoView({ block: "end" }); return false; }
    var nomes = { nome: "seu nome", rua: "a rua", bairro: "o bairro", num: "o número" };
    var falta = Object.keys(nomes).filter(function (n) { var f = !val(n); campo(n).setAttribute("aria-invalid", f); return f; });
    $("#pagar").classList.toggle("ruim", !pag()); if (!pag()) { nomes.pag = "como vai pagar"; falta.push("pag"); }
    var f = $("#falta"), e = falta.length ? "" : erroTroco(); f.hidden = !falta.length && !e;
    if (e) { f.textContent = cola(e); campo("troco").focus(); campo("troco").setAttribute("aria-invalid", true); return false; }
    if (!falta.length) return true;
    f.textContent = "Falta " + falta.map(function (n) { return nomes[n]; }).join(", ").replace(/, ([^,]*)$/, " e $1") + ".";
    (falta[0] === "pag" ? $("[name=pag]") : campo(falta[0])).focus(); return false;
  }

  /* rua e bairro: ruas do município em ruas.js, carregadas só quando a sacola abre. Aceita "indaiacu", "indaiassu"... */
  var som = function (t) { return limpo(t).replace(/manuel/g, "manoel").replace(/ph/g, "f").replace(/g(?=[ei])/g, "j").replace(/m/g, "n").replace(/ss|[cz]/g, "s").replace(/y/g, "i").replace(/w/g, "v").replace(/h/g, "").replace(/(.)\1/g, "$1"); };
  var TIPOS = /^(r|rua|av|avenida|tv|trav|travessa|estrada|est|rod|rodovia|al|alameda|pc|praca|de|da|do|das|dos|as)\.?$/;
  var palavras = function (t) { return limpo(t).replace(/[^a-z0-9]+/g, " ").trim().replace(/\b0+(?=\d)/g, "").split(" "); };
  var semTipo = function (t) { var p = palavras(t), q = p.filter(function (x) { return !TIPOS.test(x); }); return q.length ? q : p; };
  function sugerir(inp, ul, itens, escolheu) {
    var junta = function (p) { return " " + p.map(som).join(" ") + " "; };
    var base = itens.map(function (x) { return { n: x[0], sub: x[1] || "", c: semTipo(x[0]).join(" "), nb: junta(semTipo(x[0] + " " + (x[2] || ""))), b: junta(palavras(x[0] + " " + (x[1] || "") + " " + (x[2] || ""))) }; }), achados = [], ativo = -1;
    function render() {
      ul.innerHTML = achados.map(function (r, k) { return '<li role="option" id="' + ul.id + "-" + k + '" aria-selected="' + (k === ativo) + '" data-k="' + k + '"><span>' + esc(r.n) + "</span>" + (r.sub ? "<small>" + esc(r.sub) + "</small>" : ul.id === "l-rua" ? "<small>escreva o bairro</small>" : "") + "</li>"; }).join("");
      ul.hidden = !achados.length; inp.setAttribute("aria-expanded", !!achados.length);
      if (ativo >= 0) { inp.setAttribute("aria-activedescendant", ul.id + "-" + ativo); ul.children[ativo].scrollIntoView({ block: "nearest" }); } else inp.removeAttribute("aria-activedescendant");
    }
    function buscar() {
      var t = semTipo(inp.value), igual = t.join(" "), w = t.map(som).filter(Boolean), eraVazia = ul.hidden; ativo = -1;
      var soTipo = palavras(inp.value).every(function (x) { return TIPOS.test(x); }), frase = " " + w.join(" ");
      /* 0 nome igual, 1 a frase inteira no nome, 2 começo da frase, 3 as palavras no nome, 4 e 5 só com a ajuda do bairro */
      var nivel = function (r) {
        var todas = function (onde, antes) { return w.every(function (x) { return onde.indexOf(antes + x) >= 0; }); };
        return r.c === igual ? 0 : !w.length ? 9 : r.nb.indexOf(frase + " ") >= 0 ? 1 : r.nb.indexOf(frase) >= 0 ? 2 : todas(r.nb, " ") ? 3 : todas(r.b, " ") ? 4 : todas(r.b, "") ? 5 : 9;
      };
      achados = inp.value.trim().length < 2 || soTipo ? [] : base.map(function (r) { return { r: r, v: nivel(r) }; }).filter(function (x) { return x.v < 9; });
      /* achou no nome da rua? Então "são joão" não traz toda rua do bairro Barra de São João */
      if (achados.some(function (x) { return x.v < 4; })) achados = achados.filter(function (x) { return x.v < 4; });
      achados = achados.sort(function (a, b) { return a.v - b.v || !a.r.sub - !b.r.sub || a.r.n.length - b.r.n.length || a.r.n.localeCompare(b.r.n); }).slice(0, 20).map(function (x) { return x.r; });
      render(); if (eraVazia && achados.length) inp.closest(".auto").scrollIntoView({ block: "start" });
    }
    function fim() { achados = []; ativo = -1; render(); }
    function escolher(k) { var r = achados[k]; if (!r) return; inp.value = r.n; fim(); escolheu(r); ["rua", "bairro"].forEach(function (n) { if (val(n)) campo(n).removeAttribute("aria-invalid"); }); $("#falta").hidden = true; guardar(); link(); }
    inp.addEventListener("input", buscar);
    inp.addEventListener("keydown", function (e) {
      if (!achados.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); ativo = e.key === "ArrowDown" ? (ativo + 1) % achados.length : (ativo < 1 ? achados.length : ativo) - 1; render(); }
      else if (e.key === "Enter" && ativo >= 0) { e.preventDefault(); escolher(ativo); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fim(); }
    });
    ul.addEventListener("mousedown", function (e) { e.preventDefault(); });
    ul.addEventListener("click", function (e) { var li = e.target.closest("[data-k]"); if (li) escolher(+li.dataset.k); });
    inp.addEventListener("blur", function () { setTimeout(function () { if (document.activeElement !== inp) fim(); }, 180); }); /* saiu e voltou rápido: a lista fica */
    if (document.activeElement === inp) buscar();
  }
  var pediuRuas;
  function carregarRuas() {
    if (pediuRuas) return; pediuRuas = true;
    var s = document.createElement("script"); s.src = "assets/js/ruas.js";
    s.onload = function () {
      var b = campo("bairro");
      sugerir(campo("rua"), $("#l-rua"), window.RUAS, function (r) { if (r.sub) { b.value = r.sub; bairroAuto = true; } campo(b.value ? "num" : "bairro").focus(); });
      sugerir(b, $("#l-bairro"), window.BAIRROS.map(function (x) { return [x]; }), function () { bairroAuto = false; campo("num").focus(); });
    };
    s.onerror = function () { pediuRuas = false; }; /* sem a lista, o cliente ainda digita livre */
    document.head.appendChild(s);
  }
  var relogio;
  function avisar(t) { var a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(relogio); relogio = setTimeout(function () { a.classList.remove("on"); }, 2600); }

  /* cardápio em lista */
  var filtro = S.cardapio[0].id, daAba = function (id) { return S.abas.filter(function (a) { return a.id === id; })[0]; };
  /* uma aba abre várias categorias de uma vez */
  function aberto(id) { var a = daAba(filtro); return filtro === "tudo" ? id === "tudo" : a ? a.cats.indexOf(id) >= 0 : id === filtro; }
  function abas() { /* aba com tudo esgotado some e volta sozinha */
    $("#abas").innerHTML = '<button type="button" data-inicio>' + ic("aba-inicio") + "Início</button>" + S.abas.filter(function (a) { return a.cats.some(function (c) { return cat[c].itens.some(function (i) { return !i.esgotado; }); }); })
      .map(function (a) { return '<button type="button" data-cat="' + a.id + '">' + ic("aba-" + a.id) + a.n + "</button>"; }).join(""); ultimoEstado = null; rolou();
  }
  $("#cats").innerHTML = $("#tira").innerHTML = S.cardapio.map(function (c) { return '<button type="button" data-cat="' + c.id + '">' + c.nome + "<sup>" + c.itens.length + "</sup></button>"; }).join("") + '<button type="button" data-cat="tudo">Tudo<sup>' + Object.keys(porId).length + "</sup></button>";
  /* perto do cardápio, baixa as primeiras fotos de cada categoria uma a uma: trocar de categoria não mostra quadro vazio */
  var perto = false, prontas = [], jeito = function (k) { return perto && k < 5 ? 'decoding="sync"' : 'loading="lazy"'; };
  function adianta() {
    var rede = navigator.connection || {}, f = []; perto = true; if (rede.saveData || /2g/.test(rede.effectiveType)) return;
    S.cardapio.forEach(function (c) { if (c.foto) f.push("assets/img/cat/" + c.id + ".webp"); c.itens.slice().sort(function (x, y) { return N(2) ? !!x.esgotado - !!y.esgotado : 0; }).slice(0, 4).forEach(function (i) { f.push(foto(i.f)); }); });
    (function outra() { if (!f.length) return; var m = new Image(); prontas.push(m); m.onload = m.onerror = outra; m.src = f.shift(); })();
  }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e, o) { if (e[e.length - 1].isIntersecting) { o.disconnect(); adianta(); } }, { rootMargin: "300px" }).observe($("#lista"));
  function linha(i, k) {
    return '<li class="linha' + (i.esgotado ? " fora" : "") + '"><img src="' + foto(i.f) + '" width="480" height="480" ' + jeito(k) + ' alt=""><div class="linha-texto"><h4>' + i.n + "</h4>" + (i.d ? "<p>" + i.d + "</p>" : "") + '</div><div class="linha-compra"><b class="linha-preco">' + brl(i.p) + "</b>" + (i.esgotado ? "<em>Esgotado</em>" : controle(i)) + "</div></li>";
  }
  /* busca: "x tudo", "xtudo" e "X-Tudo" acham o mesmo; "ovo bacon" acha quem tem os dois; "burger" vale "burguer" */
  var chave = function (t) { return limpo(t).replace(/burg(?=er)/g, "burgu").replace(/[^a-z0-9]+/g, " ").trim(); };
  function acha(b, t) { t = chave(t); return b.split(" ").every(function (x) { return t.indexOf(x) >= 0; }) || t.replace(/ /g, "").indexOf(b.replace(/ /g, "")) >= 0; }
  function listar(parado) { /* parado: não rola as categorias, só redesenha */
    var b = chave($("#busca").value), n = 0;
    $$("#cats button, #tira button").forEach(function (x) { x.setAttribute("aria-pressed", !b && aberto(x.dataset.cat)); });
    if (parado !== true) ["#tira", "#cats"].forEach(function (q) { var f = $(q), a = f.querySelector("[aria-pressed=true]"); if (a) f.scrollTo({ left: a.offsetLeft - (f.clientWidth - a.offsetWidth) / 2, behavior: calmo ? "auto" : "smooth" }); });
    $("#lista").innerHTML = S.cardapio.map(function (c) {
      if (!b && filtro !== "tudo" && !aberto(c.id)) return "";
      var it = c.itens.filter(function (i) { return !b || acha(b, i.n + " " + i.d + " " + c.nome); });
      n += it.length; if (!it.length) return "";
      if (N(2)) { var fora = it.filter(function (i) { return i.esgotado; }); it = it.filter(function (i) { return !i.esgotado; }); } /* esgotado vai para o fim da categoria */
      return '<div class="grupo"><div class="grupo-topo"><h3>' + c.nome + "</h3>" + (c.frase && !b ? "<p>" + c.frase + "</p>" : "") + (c.foto && !b ? '<img src="assets/img/cat/' + c.id + '.webp" width="900" height="640" ' + jeito(0) + ' alt="">' : "") + "</div><ul>" + it.map(linha).join("") + (fora && fora.length ? '<li class="acabaram">Esgotado no momento</li>' + fora.map(linha).join("") : "") + "</ul></div>";
    }).join("") || '<p class="nada">Nada com esse nome. Tente "bacon", "frango" ou "batata".</p>';
    $("#achados").textContent = b ? (n === 1 ? "1 item encontrado" : n + " itens encontrados") : "";
    ultimoEstado = null; rolou(); /* trocou de categoria sem rolar: o botão do rodapé acompanha */
  }
  $("#busca").addEventListener("input", listar);

  /* o botão do WhatsApp aparece quando a pessoa rola para cima e para, e só onde não tampa texto, foto nem botão */
  var altura = 0, subindo = false, ultimoEstado, parou, zapBt = $(".zap");
  function tampa() {
    var z = zapBt.getBoundingClientRect(), g = document.createRange(), bate = function (c) { return c.width && c.left < z.right + 4 && c.right > z.left - 4 && c.top < z.bottom + 4 && c.bottom > z.top - 4; };
    return $$("main h2, main h3, main p, main dt, main dd, main b, main span, main img, main button, main a, footer p, footer a, footer address, footer img").some(function (n) {
      if (!bate(n.getBoundingClientRect())) return false;
      if (/^(IMG|BUTTON)$/.test(n.tagName)) return true;
      g.selectNodeContents(n); return [].some.call(g.getClientRects(), bate); /* linha de texto, não a caixa inteira */
    });
  }
  function rolou() {
    var y = scrollY; if (Math.abs(y - altura) > 6) { subindo = y < altura; altura = y; }
    var l = $("#lista").getBoundingClientRect();
    var dentro = l.top < innerHeight * .6 && l.bottom > 160, qual = dentro ? filtro : "", estado = qual + (l.top < 108 && l.bottom > 220);
    if (zapBt.classList.contains("on")) zapBt.classList.remove("on");
    clearTimeout(parou); if (subindo && y > innerHeight * .6) parou = setTimeout(function () { zapBt.classList.toggle("on", !tampa()); }, 160);
    if (estado === ultimoEstado) return; ultimoEstado = estado; /* nada mudou: não mexe na página */
    $("#tira").classList.toggle("on", l.top < 108 && l.bottom > 220);
    $$("#abas button").forEach(function (b) { var a = daAba(b.dataset.cat), on = a ? qual === a.id || a.cats.indexOf(qual) >= 0 : !dentro; if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
  }
  var pede = 0; addEventListener("scroll", function () { if (!pede) pede = requestAnimationFrame(function () { pede = 0; rolou(); }); }, { passive: true });

  /* notinha de conferência: o papel sai linha por linha, e os botões ficam sempre à vista */
  var papel = $("#papel"), recibo = $("#recibo"), imprime = null;
  var motor = (function () { /* linha por linha, com respiros desiguais */
    var n = 16, w = [], i, t = 0, q = [{ transform: "translateY(-100%)", offset: 0 }], s;
    for (i = 0; i < n; i++) w.push(1 + (i * 7 % 5) * .13 + (i === 4 || i === 11 ? .9 : 0));
    s = w.reduce(function (a, b) { return a + b; }, 0);
    w.forEach(function (v, k) {
      var y = "translateY(" + ((k + 1) / n - 1) * 100 + "%)";
      q.push({ transform: y, offset: (t + Math.min(.62, v * .6)) / s }); t += v; q.push({ transform: y, offset: k === n - 1 ? 1 : t / s });
    });
    return q;
  })();
  function nota() {
    var d = new Date(), l = function (a, b) { return "<p class=\"par\"><span>" + a + "</span><span>" + b + "</span></p>"; };
    var barras = "", k; for (k = 0; k < 55; k++) barras += '<rect x="' + k * 4 + '" width="' + [1.3, 2.6, 1.3, 3.2, 0, 2][(k * 13 + d.getMinutes() + k * k % 7) % 6] + '" height="34"/>';
    $("#papel-corpo").innerHTML = "<h3>" + S.nome + "</h3><p class=\"meio\">Delivery em Casimiro de Abreu - RJ</p><hr>" +
      l(d.toLocaleDateString("pt-BR"), d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })) + "<hr>" +
      pedido.map(function (x) { return l("<b>" + x.q + "x " + nomeDe(x) + "</b>", brl(preco(x))) + (nAdic(x) && x.q > 1 ? '<p class="extra">Em cada um:</p>' : "") + adicionados(x).map(function (a) { return '<p class="extra">+ ' + a + "</p>"; }).join("") + "<hr>"; }).join("") +
      '<p class="par soma"><span>' + (N(7) ? "Subtotal" : "Total") + "</span><span>" + brl(soma()) + "</span></p><p>" + (N(7) ? "Sem a taxa. A loja confirma o valor da taxa na conversa." : "Sem a taxa de entrega") + "</p><hr>" + dados().map(function (x) { return '<p class="dado"><b>' + x[0] + "</b><span>" + esc(x[1]) + "</span></p>"; }).join("") + '<svg viewBox="0 0 220 34" preserveAspectRatio="none" aria-hidden="true">' + barras + '</svg><p class="meio">Falta só enviar no WhatsApp.<br>Não vale como nota fiscal.</p>';
  }
  function imprimir() {
    nota(); if (imprime) imprime.cancel(); recibo.scrollTop = 0; $("#r-outro").hidden = true; $("#r-mudar").hidden = false;
    if (calmo || !papel.animate) return;
    imprime = papel.animate(motor, { duration: 1500, easing: "linear", fill: "backwards", delay: 120 });
    imprime.onfinish = function () { imprime = null; };
  }
  function tela(r) { recibo.hidden = $("#recibo-pe").hidden = !r; dlg.classList.toggle("no-recibo", r); $("#t-sacola").textContent = r ? "Seu pedido" : "Sua sacola"; }
  $("#fechar").addEventListener("click", function () { if (!confere()) return; link(); tela(true); imprimir(); $("#enviar").focus({ preventScroll: true }); });
  $("#enviar").addEventListener("click", function () { try { localStorage.setItem("biju-ultimo", JSON.stringify(pedido.map(function (l) { return { f: l.f, q: l.q, a: l.a }; }))); } catch (e) {} $("#r-outro").hidden = false; $("#r-mudar").hidden = true; });
  function zerar() { pedido = []; aberta = 0; campo("obs").value = ""; guardar(); pintar(); } /* nome e endereço ficam para o próximo */
  var certeza;
  function perguntar(sim) { clearTimeout(certeza); $("#apagar").classList.toggle("certeza", sim); $("#apagar span").textContent = sim ? "Toque de novo para apagar" : "Apagar tudo"; if (sim) certeza = setTimeout(perguntar, 4000, false); }
  $("#apagar").addEventListener("click", function () { if (!this.classList.contains("certeza")) return perguntar(true); perguntar(false); zerar(); });
  $("#r-mudar").addEventListener("click", function () { tela(false); });
  $("#r-outro").addEventListener("click", function () { zerar(); dlg.close(); });
  $("#sacola").addEventListener("close", function () { if (imprime) { imprime.cancel(); imprime = null; } tela(false); });

  /* cliques */
  var dlg = $("#sacola"); if (N(7)) $("#sacola-pe p span").textContent = "Subtotal (sem a taxa)";
  function foco(raiz, sel, reserva) { var a = raiz.querySelector(sel) || (reserva && raiz.querySelector(reserva)); if (a) a.focus({ preventScroll: true }); } /* o botão foi redesenhado */
  document.addEventListener("click", function (e) {
    var b, t = e.target;
    if ((b = t.closest("[data-add], [data-menos]"))) {
      var add = b.hasAttribute("data-add"), id = add ? b.dataset.add : b.dataset.menos, dentro = b.closest("[data-controle]"), caixa = b.closest("section");
      if (add && porId[id].esgotado) return avisar(porId[id].n + " acabou hoje.");
      if (add && aceita(id)) return escolher(id);
      mudar(id, add ? 1 : -1);
      if (add) avisar(porId[id].n + " na sacola");
      if (dentro) foco(caixa, (add ? "[data-add=" : "[data-menos=") + '"' + id + '"]', '[data-add="' + id + '"]');
    } else if ((b = t.closest("[data-lin]"))) {
      var lin = linhaDe(b.dataset.lin), sel = '[data-lin="' + lin.k + '"][data-d="' + b.dataset.d + '"]'; tirar(lin, +b.dataset.d); guardar(); pintar(); foco(dlg, sel, "[data-lin], #ir-cardapio");
    } else if ((b = t.closest("[data-abre]"))) {
      aberta = aberta === +b.dataset.abre ? 0 : +b.dataset.abre; pintar(); foco(dlg, '[data-abre="' + b.dataset.abre + '"]');
    } else if ((b = t.closest("[data-adic]"))) {
      var rapida = b.dataset.de === "0", de = rapida ? novo : linhaDe(b.dataset.de), x = b.dataset.adic, n = (de.a[x] || 0) + +b.dataset.d; if (n > 0) de.a[x] = n; else delete de.a[x];
      if (rapida) pintarEscolha(); else { guardar(); pintar(); } var q = '[data-adic="' + x + '"]'; foco(rapida ? escolha : dlg, q + '[data-d="' + b.dataset.d + '"]:not(:disabled)', q);
    } else if ((b = t.closest("[data-separar]"))) {
      var velha = linhaDe(b.dataset.separar), so = nova(velha.f, 1, JSON.parse(JSON.stringify(velha.a))); velha.q--; pedido.splice(pedido.indexOf(velha) + 1, 0, so); aberta = so.k;
      guardar(); pintar(); foco(dlg, '[data-abre="' + so.k + '"]'); $('[data-abre="' + so.k + '"]').closest("li").scrollIntoView({ block: "start" });
    } else if ((b = t.closest("[data-passo]"))) passar(+b.dataset.passo);
    else if ((b = t.closest("[data-ponto]"))) { quieto = Date.now() + 9000; vai(+b.dataset.ponto); }
    else if (t.closest("[data-inicio]")) scrollTo({ top: 0, behavior: "instant" });
    else if ((b = t.closest("[data-cat]"))) { filtro = b.dataset.cat; $("#busca").value = ""; listar(); if (b.closest("#tira, #abas")) scrollTo({ top: $("#lista").getBoundingClientRect().top + scrollY - 104, behavior: "instant" }); }
    else if (t.closest("[data-abrir-sacola]")) { aberta = 0; pintar(); dlg.showModal(); barrinha(); carregarRuas(); estoque(); }
    else if (t === dlg || t === escolha || t.closest("#e-fecha")) (t === dlg ? dlg : escolha).close();
  });
  $("#ir-cardapio").addEventListener("click", function () { dlg.close(); $("#cardapio").scrollIntoView(); });
  /* mudou a rua? O bairro que veio com a rua antiga sai. O que a pessoa digitou fica */
  campo("rua").addEventListener("input", function () { if (bairroAuto) { campo("bairro").value = ""; bairroAuto = false; } });
  campo("bairro").addEventListener("input", function () { bairroAuto = false; });
  campo("troco").addEventListener("blur", dicaTroco);
  $("#campos").addEventListener("input", function (e) { if (e.target.value) e.target.removeAttribute("aria-invalid"); $("#falta").hidden = true; if (e.target.name === "pag") $("#pagar").classList.remove("ruim"); guardar(); link(); });

  /* entrada curta ao rolar */
  document.addEventListener("touchstart", function () {}, { passive: true }); /* o iPhone só escurece o botão tocado se a página escuta o toque */
  if ("IntersectionObserver" in window && !calmo) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("visto"); io.unobserve(x.target); } }); }, { threshold: .01, rootMargin: "0px 0px -8% 0px" });
    $$(".entra, .mural img").forEach(function (n) { n.classList.add("espera"); io.observe(n); });
  }
  /* esgotado ao vivo: lê o que o dono marcou no painel. Sem internet ou sem banco, vale o config.js */
  function estoque() {
    if (!S.estoque || document.hidden || !window.fetch) return;
    fetch(S.estoque.url + "itens?select=f,esgotado", { headers: { apikey: S.estoque.chave }, cache: "no-store" }).then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (l) {
      var mudou = l.filter(function (x) { var i = porId[x.f]; if (!i || !!i.esgotado === x.esgotado) return false; i.esgotado = x.esgotado; return true; });
      if (mudou.length) { vitrine(); combos(); abas(); listar(true); pintar(); letreiro(); }
    }).catch(function () {});
  }
  estoque(); setInterval(estoque, 60000); document.addEventListener("visibilitychange", estoque);

  /* O celular guarda a página por até 10 minutos. Se a que está no ar é mais nova, recarrega uma vez.
     Não mexe com janela aberta nem com quem está digitando; a sacola fica guardada. */
  function atualizar() {
    if (document.hidden) return;
    fetch(location.pathname, { method: "HEAD", cache: "no-store" }).then(function (r) {
      var nova = Date.parse(r.headers.get("last-modified")), dig = document.activeElement;
      if (!r.ok || !(nova > Date.parse(document.lastModified) + 1500)) return;
      if ($("dialog[open]") || (dig && /^(INPUT|TEXTAREA|SELECT)$/.test(dig.tagName))) return;
      if (sessionStorage.getItem("biju-versao") === String(nova)) return;
      sessionStorage.setItem("biju-versao", nova); location.reload();
    }).catch(function () {});
  }
  atualizar(); document.addEventListener("visibilitychange", atualizar);

  abas(); listar(); pintar();
  if (voltou) setTimeout(function () { avisar("Seu pedido ficou guardado: " + voltou + (voltou > 1 ? " itens" : " item")); }, $("#carga") ? 1900 : 500);
})();
