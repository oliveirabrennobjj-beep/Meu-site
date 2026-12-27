(function () {
  "use strict";
  var S = window.SITE, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var brl = function (v) { return "R$ " + v.toFixed(2).replace(".", ",").replace(/(\d)(?=\d{3},)/, "$1."); };
  var curto = function (v) { return "R$ " + (v % 1 ? v.toFixed(2).replace(".", ",") : v); };
  var ic = function (n) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var limpo = function (t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/mucarela|muzarela|mozarela/g, "mussarela"); };
  var porId = {}, cat = {};
  S.cardapio.forEach(function (c) { cat[c.id] = c; c.itens.forEach(function (i) { porId[i.f] = i; i.cat = c.nome; }); });
  var palco = function (f, sizes, extra) {
    return '<img src="assets/img/palco/' + f + '-900.webp" srcset="assets/img/palco/' + f + '-560.webp 560w, assets/img/palco/' + f + '-900.webp 900w" sizes="' + sizes + '" alt="' + porId[f].n + '" ' + (extra || "") + ">";
  };
  var zap = function (t) { return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(t); };

  /* aberto ou fechado, no horário de Brasília. Para mostrar o site: ?loja=aberta ou ?loja=fechada no fim do link */
  var NOMES = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"], forcar = (location.search.match(/[?&]loja=(aberta|fechada)/) || [])[1];
  function loja() {
    var p = {}; new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var h = S.horario, hora = p.hour + ":" + p.minute, dia = function (n) { return new Date(Date.UTC(+p.year, p.month - 1, +p.day + n)); };
    var abre = function (n) { var d = dia(n); return h.dias.indexOf(d.getUTCDay()) >= 0 && h.folgas.indexOf(d.toISOString().slice(0, 10)) < 0; };
    var vira = h.fecha && h.fecha <= h.abre; /* fecha depois da meia-noite */
    var aberta = (abre(0) && hora >= h.abre && (!h.fecha || vira || hora < h.fecha)) || (vira && abre(-1) && hora < h.fecha);
    var antes = !aberta && abre(0) && hora < h.abre; /* dia de abrir, ainda cedo: já aceita pedido */
    if (forcar) { aberta = forcar === "aberta"; antes = false; }
    var n = antes ? 0 : 1; while (!abre(n) && n < 60) n++;
    var d = dia(n).getUTCDay();
    return { aberta: aberta, antes: antes, vende: aberta || antes, curto: n > 1 ? NOMES[d] : n ? "amanhã" : "hoje", quando: n > 6 ? "dia " + dia(n).toISOString().slice(5, 10).split("-").reverse().join("/") : n > 1 ? NOMES[d] + (d % 6 ? "-feira" : "") : n ? "amanhã" : "hoje" };
  }
  var L = loja();
  function status() {
    var vendia = L.vende; L = loja();
    if (vendia && !L.vende && $("#sacola").open) L.vende = true; /* não corta quem já está fechando o pedido */
    var e = $("#status"); e.className = "status " + (L.aberta ? "sim" : "nao");
    e.innerHTML = L.antes ? "abre às " + S.horario.abre : (L.aberta ? "aberto" : "fechado") + "<span>" + (L.aberta ? "desde " + S.horario.abre : "abre " + L.curto + ", " + S.horario.abre) + "</span>";
    $("#quando").innerHTML = L.antes ? "<strong>A loja abre hoje às " + S.horario.abre + ".</strong> Seu pedido é preparado a partir dessa hora." : "<strong>Entrega</strong> de terça a domingo, a partir das " + S.horario.abre + ".";
    document.body.classList.toggle("loja-fechada", !L.vende);
    $$("[data-abre-quando]").forEach(function (x) { x.textContent = "Abrimos " + L.quando + ", a partir das " + S.horario.abre + "."; });
    if (L.vende && !vendia && $("#carga.fechada")) $("#ver-cardapio").click();
  }
  status(); setInterval(status, 30000);
  /* fechada: dá para olhar o cardápio, mas nenhum botão de pedido funciona */
  document.addEventListener("click", function (e) {
    if (L.vende || !e.target.closest('[data-add], [data-menos], [data-abrir-sacola], #combo-ir, #fechar, #enviar, a[href*="wa.me"]')) return;
    if (e.target.closest("#combo-ir") && K.etapa < 2) return; /* montar pode, pôr na sacola não */
    e.preventDefault(); e.stopPropagation(); avisar("Estamos fechados. Abrimos " + L.quando + ", a partir das " + S.horario.abre + ".");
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
    function vai() { if (foi) return; foi = true; c.classList.add("logo"); setTimeout(abrir, 950); }
    if (l.complete) vai(); else { l.onload = l.onerror = vai; setTimeout(vai, 900); }
  })();

  /* links de WhatsApp */
  $$("[data-zap]").forEach(function (a) { a.href = zap(S.mensagem); a.target = "_blank"; a.rel = "noopener"; });
  if (S.previa) document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href*="wa.me"]');
    if (a) { e.preventDefault(); e.stopPropagation(); $("#sacola").close(); avisar("Prévia do site: no ar, este botão abre o WhatsApp da loja."); }
  }, true);

  /* capa */
  var naCapa = 0;
  $("#minis").innerHTML = S.capa.map(function (c, k) {
    return '<button type="button" data-capa="' + k + '" aria-pressed="' + !k + '" aria-label="' + porId[c.f].n + '"><img src="assets/img/itens/' + c.f + '.webp" width="480" height="480" alt=""></button>';
  }).join("");
  function capa(k) {
    if (k === naCapa) return; naCapa = k;
    var c = S.capa[k], i = porId[c.f], caixa = $("#capa-foto"), velha = caixa.querySelector("img:not(.vai)");
    $$("[data-capa]").forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.capa === k); });
    if (velha) { velha.classList.add("vai"); setTimeout(function () { velha.remove(); }, calmo ? 0 : 420); }
    caixa.insertAdjacentHTML("beforeend", palco(c.f, "(min-width: 900px) 58vw, 104vw", 'class="vem"'));
    $("#manchete").innerHTML = c.linhas.map(function (l) { return "<span><i>" + l + "</i></span>"; }).join("");
    $("#manchete").classList.add("troca");
    $("#capa-desc").textContent = i.d; $("#etiqueta").innerHTML = "<span>" + i.n + "</span><b>" + curto(i.p) + "</b>";
  }

  /* desfile de destaques */
  var D = S.destaques, slide = 0, desfile = $("#destaques");
  $("#slides").innerHTML = D.map(function (d, k) {
    var i = porId[d.f];
    return '<article class="slide s' + (k + 1) + '" aria-label="' + (k + 1) + " de " + D.length + '"><p class="vazado" aria-hidden="true">' + d.linhas.join("<br>") + "</p>" +
      palco(d.f, "(min-width: 900px) 56vw, 96vw", 'loading="lazy"') + '<div class="slide-texto"><h2>' + d.linhas.join("<br>") + "</h2><p>" + d.frase + '</p><ul>' + d.tem.map(function (t) { return "<li>" + t + "</li>"; }).join(" ") +
      '</ul><div class="slide-pe"><b>' + curto(i.p) + '</b><button class="bt" type="button" data-add="' + d.f + '">Pôr na sacola</button></div></div></article>';
  }).join("");
  function passar(k) {
    slide = (k + D.length) % D.length;
    $$(".slide").forEach(function (s, j) { s.classList.toggle("on", j === slide); s.inert = j !== slide; });
    desfile.style.backgroundColor = D[slide].fundo;
    var c = $("#contador"); c.querySelector("b").textContent = "0" + (slide + 1); c.querySelector("span").textContent = "0" + D.length;
    c.querySelector("u").style.transform = "scaleX(" + (slide + 1) / D.length + ")";
  }
  passar(0);
  var toque = null;
  desfile.addEventListener("touchstart", function (e) { toque = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  desfile.addEventListener("touchend", function (e) {
    if (!toque) return; var x = e.changedTouches[0].clientX - toque[0], y = e.changedTouches[0].clientY - toque[1]; toque = null;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.4) passar(slide + (x < 0 ? 1 : -1));
  }, { passive: true });
  desfile.addEventListener("keydown", function (e) { var n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); passar(slide + n); } });

  /* letreiro com preços do cardápio */
  (function () {
    var t = S.cardapio.map(function (c) { return c.itens.filter(function (i) { return !i.esgotado; }).slice(0, 3); }).reduce(function (a, b) { return a.concat(b); }, [])
      .map(function (i) { return "<span>" + i.n + " <b>" + curto(i.p) + "</b></span>"; }).join("");
    $("#letreiro").innerHTML = t + t;
  })();

  /* sacola: cada linha tem lanche (f), quantidade (q) e adicionais (a). Fica guardada no celular por S.guardarMinutos */
  var esc = function (t) { return t.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var CHAVE = "biju-pedido", CAMPOS = ["nome", "rua", "bairro", "num", "ref", "troco", "obs"], pedido = [], aberta = 0, serie = 0, voltou = 0;
  var adic = {}; S.adicionais.forEach(function (a) { adic[a.id] = a; });
  var campo = function (n) { return $("#c-" + n); }, val = function (n) { return campo(n).value.trim(); };
  var pag = function () { var r = $("[name=pag]:checked"); return r ? r.value : ""; };
  var comoPaga = function () { var t = val("troco"); return pag() + (pag() === "Dinheiro" && t ? ", troco para " + (/^\d+([.,]\d+)?$/.test(t) ? "R$ " + t : t) : ""); };
  function nova(f, q, a) { return { k: ++serie, f: f, q: q, a: a || {} }; }
  function aceita(f) { return S.adicionais.length && S.semAdicional.indexOf(f) < 0 && !semNaCategoria(f); }
  function semNaCategoria(f) { return S.cardapio.some(function (c) { return S.semAdicional.indexOf(c.id) >= 0 && c.itens.indexOf(porId[f]) >= 0; }); }
  var nAdic = function (l) { return Object.keys(l.a).reduce(function (s, x) { return s + l.a[x]; }, 0); };
  var preco = function (l) { return l.q * (porId[l.f].p + Object.keys(l.a).reduce(function (s, x) { return s + l.a[x] * adic[x].p; }, 0)); };
  var listaAdic = function (l) { return Object.keys(l.a).map(function (x) { return (l.a[x] > 1 ? l.a[x] + "x " : "") + adic[x].n; }).join(", "); };
  var qtd = function () { return pedido.reduce(function (s, l) { return s + l.q; }, 0); };
  var soma = function () { return pedido.reduce(function (s, l) { return s + preco(l); }, 0); };
  var linhaDe = function (k) { return pedido.filter(function (l) { return l.k === +k; })[0]; };

  function guardar() {
    var d = {}; CAMPOS.forEach(function (n) { d[n] = campo(n).value; }); d.pag = pag();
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
      $$("[name=pag]").forEach(function (r) { r.checked = r.value === g.d.pag; });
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
  function painel(l) {
    var n = nAdic(l), nome = porId[l.f].n;
    return '<div class="adic" id="adic-' + l.k + '">' + (l.q > 1 ? "<p>Vale para os " + l.q + ' desta linha. <button type="button" data-separar="' + l.k + '">Mudar só um</button></p>' : "") + "<ul>" + S.adicionais.map(function (a) {
      var q = l.a[a.id] || 0, d = ' data-adic="' + a.id + '" data-de="' + l.k + '"';
      return "<li><span>" + a.n + "<small>+ " + curto(a.p) + '</small></span><span class="controle">' + (q ? '<button type="button" class="quad" data-d="-1"' + d + ' aria-label="Tirar ' + a.n + '">' + ic("minus") + "</button><b>" + q + "</b>" : "") +
        '<button type="button" class="quad mais" data-d="1"' + d + (n >= S.maxAdicionais ? " disabled" : "") + ' aria-label="Pôr ' + a.n + " no " + nome + '">' + ic("plus") + "</button></span></li>";
    }).join("") + "</ul>" + (n >= S.maxAdicionais ? "<p>A loja aceita até " + S.maxAdicionais + " adicionais por lanche.</p>" : "") + "</div>";
  }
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
      return '<li><img src="assets/img/itens/' + l.f + '.webp" width="64" height="64" alt=""><div><strong>' + i.n + "</strong><small>" + (n ? (l.q > 1 ? "cada um com " : "com ") + listaAdic(l) : i.cat) + "</small><span>" + brl(preco(l)) + '</span></div><span class="controle"><button type="button" class="quad" data-lin="' + l.k + '" data-d="-1" aria-label="Tirar um ' + i.n + '">' + ic("minus") + "</button><b>" + l.q + '</b><button type="button" class="quad mais" data-lin="' + l.k + '" data-d="1" aria-label="Mais um ' + i.n + '">' + ic("plus") + "</button></span>" +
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
    faixa.innerHTML = op.map(function (f) { var i = porId[f]; return '<li><button type="button" data-add="' + f + '"><img src="assets/img/itens/' + f + '.webp" width="480" height="480" loading="lazy" alt=""><i>' + ic("plus") + "</i><span>" + i.n + "</span><b>" + curto(i.p) + '</b><span class="so-leitor">Pôr na sacola</span></button></li>'; }).join("");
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
  function endereco() { return [val("rua") + (val("num") ? ", " + val("num") : ""), val("bairro")].filter(Boolean).join(" - "); }
  function link() {
    var t = ["Olá, Biju Lanches! Quero fazer este pedido:", ""];
    pedido.forEach(function (l) {
      t.push(l.q + "x " + porId[l.f].n + (l.f === "egg-cheddar-frango" ? " (frango)" : "") + " - " + brl(preco(l)));
      if (nAdic(l)) t.push("   " + (l.q > 1 ? "cada um com: " : "com: ") + listaAdic(l));
    });
    t.push("", "*Total: " + brl(soma()) + "* (sem a taxa de entrega)");
    if (val("nome")) t.push("", "Nome: " + val("nome"));
    if (endereco()) t.push("Entregar em: " + endereco());
    if (val("ref")) t.push("Referência: " + val("ref"));
    if (pag()) t.push("Pago na entrega: " + comoPaga());
    if (val("obs")) t.push("Observação: " + val("obs"));
    $("#troco").hidden = pag() !== "Dinheiro";
    var a = $("#enviar"); a.href = zap(t.join("\n")); a.target = "_blank"; a.rel = "noopener";
  }
  function confere() { /* devolve true quando dá para fechar */
    var nomes = { nome: "seu nome", rua: "a rua", bairro: "o bairro", num: "o número" };
    var falta = Object.keys(nomes).filter(function (n) { var f = !val(n); campo(n).setAttribute("aria-invalid", f); return f; });
    $("#pagar").classList.toggle("ruim", !pag()); if (!pag()) { nomes.pag = "como vai pagar"; falta.push("pag"); }
    var f = $("#falta"); f.hidden = !falta.length;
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
    var base = itens.map(function (x) { return { n: x[0], sub: x[1] || "", b: som(palavras(x[0] + " " + (x[1] || "") + " " + (x[2] || "")).join(" ")), nb: " " + som(palavras(x[0]).join(" ")) + " ", c: semTipo(x[0]).join(" ") }; }), achados = [], ativo = -1;
    function render() {
      ul.innerHTML = achados.map(function (r, k) { return '<li role="option" id="' + ul.id + "-" + k + '" aria-selected="' + (k === ativo) + '" data-k="' + k + '"><span>' + esc(r.n) + "</span>" + (r.sub ? "<small>" + esc(r.sub) + "</small>" : "") + "</li>"; }).join("");
      ul.hidden = !achados.length; inp.setAttribute("aria-expanded", !!achados.length);
      if (ativo >= 0) { inp.setAttribute("aria-activedescendant", ul.id + "-" + ativo); ul.children[ativo].scrollIntoView({ block: "nearest" }); } else inp.removeAttribute("aria-activedescendant");
    }
    function buscar() {
      var t = semTipo(inp.value), igual = t.join(" "), w = t.map(som).filter(Boolean), eraVazia = ul.hidden; ativo = -1;
      /* nome igual primeiro ("Rua A", "Rua 16"), depois palavra inteira, começo de palavra e o resto */
      var nota = function (r) { return r.c === igual ? 0 : !w.length ? 9 : r.nb.indexOf(" " + w[0] + " ") >= 0 ? 1 : r.nb.indexOf(" " + w[0]) >= 0 ? 2 : 3; };
      achados = inp.value.trim().length < 2 ? [] : base.filter(function (r) { return r.c === igual || (w.length && w.every(function (x) { return r.b.indexOf(x) >= 0; })); })
        .sort(function (a, b) { return nota(a) - nota(b) || a.nb.indexOf(w[0]) - b.nb.indexOf(w[0]) || a.n.length - b.n.length; }).slice(0, 30);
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
    inp.addEventListener("blur", function () { setTimeout(fim, 180); });
    if (document.activeElement === inp) buscar();
  }
  var pediuRuas;
  function carregarRuas() {
    if (pediuRuas) return; pediuRuas = true;
    var s = document.createElement("script"); s.src = "assets/js/ruas.js";
    s.onload = function () {
      var auto = false, b = campo("bairro");
      sugerir(campo("rua"), $("#l-rua"), window.RUAS, function (r) { if (r.sub && (!b.value || auto)) { b.value = r.sub; auto = true; } campo(b.value ? "num" : "bairro").focus(); });
      sugerir(b, $("#l-bairro"), window.BAIRROS.map(function (x) { return [x]; }), function () { auto = false; campo("num").focus(); });
      b.addEventListener("input", function () { auto = false; });
    };
    s.onerror = function () { pediuRuas = false; }; /* sem a lista, o cliente ainda digita livre */
    document.head.appendChild(s);
  }
  var relogio;
  function avisar(t) { var a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(relogio); relogio = setTimeout(function () { a.classList.remove("on"); }, 2600); }

  /* cardápio em lista */
  var filtro = S.cardapio[0].id;
  $("#cats").innerHTML = $("#tira").innerHTML = S.cardapio.map(function (c) { return '<button type="button" data-cat="' + c.id + '">' + c.nome + "<sup>" + c.itens.length + "</sup></button>"; }).join("") + '<button type="button" data-cat="tudo">Tudo<sup>' + Object.keys(porId).length + "</sup></button>";
  function listar() {
    var b = limpo($("#busca").value.trim()), n = 0;
    $$("#cats button, #tira button").forEach(function (x) { x.setAttribute("aria-pressed", !b && x.dataset.cat === filtro); });
    var tira = $("#tira"), a = tira.querySelector("[aria-pressed=true]"); if (a) tira.scrollTo({ left: a.offsetLeft - (tira.clientWidth - a.offsetWidth) / 2, behavior: calmo ? "auto" : "smooth" });
    $("#lista").innerHTML = S.cardapio.map(function (c) {
      if (!b && filtro !== "tudo" && c.id !== filtro) return "";
      var it = c.itens.filter(function (i) { return !b || limpo(i.n + " " + i.d + " " + c.nome).indexOf(b) >= 0; });
      n += it.length; if (!it.length) return "";
      return '<div class="grupo"><div class="grupo-topo"><h3>' + c.nome + "</h3>" + (c.foto && !b ? '<img src="assets/img/cat/' + c.id + '.webp" width="900" height="640" loading="lazy" alt="">' : "") + "</div><ul>" + it.map(function (i) {
        return '<li class="linha' + (i.esgotado ? " fora" : "") + '"><img src="assets/img/itens/' + i.f + '.webp" width="480" height="480" loading="lazy" alt=""><div class="linha-texto"><h4>' + i.n + "</h4>" + (i.d ? "<p>" + i.d + "</p>" : "") + '</div><div class="linha-compra"><b class="linha-preco">' + curto(i.p) + "</b>" + (i.esgotado ? "<em>Esgotado</em>" : controle(i)) + "</div></li>";
      }).join("") + "</ul></div>";
    }).join("") || '<p class="nada">Nada com esse nome. Tente "bacon", "frango" ou "batata".</p>';
    $("#achados").textContent = b ? n + " itens encontrados" : "";
  }
  $("#busca").addEventListener("input", listar);

  function rolou() {
    $(".zap").classList.toggle("on", scrollY > innerHeight * .6);
    var l = $("#lista").getBoundingClientRect(), na = l.top < 108 && l.bottom > 220;
    $("#tira").classList.toggle("on", na); document.body.classList.toggle("com-tira", na);
  }
  addEventListener("scroll", rolou, { passive: true });

  /* combo em três passos */
  var E = [{ t: "Escolha o lanche", n: "lanche" }, { t: "Vai batata?", n: "porção" }, { t: "E para beber?", n: "bebida" }];
  var linhas = ["burguer", "picanha", "frango", "artesanais"], K = { etapa: 0, linha: "burguer", e: ["x-tudo", "", ""] };
  $("#linhas-lanche").innerHTML = linhas.map(function (l) { return '<button type="button" data-linha="' + l + '">' + cat[l].nome + "</button>"; }).join("");
  function combo() {
    var i = porId[K.e[0]], op = K.etapa === 0 ? cat[K.linha].itens : cat[K.etapa === 1 ? "porcoes" : "bebidas"].itens;
    $("#combo-total").textContent = brl(K.e.reduce(function (s, f) { return s + (f ? porId[f].p : 0); }, 0));
    $("#combo-nome").textContent = i.n;
    var f = $("#combo-foto"), src = "assets/img/grande/" + i.f + ".webp", at = f.querySelector(".cf:last-of-type");
    if (at.getAttribute("src") !== src) { var nova = at.cloneNode(); nova.src = src; nova.loading = "eager"; at.after(nova); nova.classList.add("vem"); setTimeout(function () { at.remove(); }, calmo ? 0 : 500); }
    $("#combo-extras").innerHTML = K.e.slice(1).map(function (x) { return x ? '<li><img src="assets/img/itens/' + x + '.webp" width="480" height="480" alt=""><span>' + porId[x].n + "</span></li>" : ""; }).join("");
    $("#passos").innerHTML = E.map(function (e, k) { return '<li><button type="button" data-etapa="' + k + '"' + (k === K.etapa ? ' aria-current="step"' : "") + "><b>" + (k + 1) + "</b> " + e.n + "</button></li>"; }).join("");
    $("#combo-pergunta").textContent = E[K.etapa].t;
    $("#linhas-lanche").hidden = K.etapa !== 0;
    $$("[data-linha]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.linha === K.linha); });
    var html = function (f, n, p) { return '<label class="op' + (f ? '"><img src="assets/img/itens/' + f + '.webp" width="480" height="480" loading="lazy" alt="">' : ' sem">') + '<input type="radio" name="op" value="' + f + '"' + (K.e[K.etapa] === f ? " checked" : "") + "><span>" + n + "</span><b>" + p + "</b></label>"; };
    $("#opcoes").innerHTML = op.filter(function (o) { return !o.esgotado; }).map(function (o) { return html(o.f, o.n, curto(o.p)); }).join("") + (K.etapa ? html("", K.etapa === 1 ? "Sem porção" : "Sem bebida", "") : "");
    $("#combo-ir").textContent = K.etapa === 2 ? "Adicionar combo à sacola" : "Escolher " + E[K.etapa + 1].n;
    $("#combo-volta").hidden = !K.etapa;
  }
  function etapa(k) { K.etapa = k; combo(); var h = $("#combo-pergunta"); h.focus({ preventScroll: true }); if ($("#passos").getBoundingClientRect().top < 60) $("#passos").scrollIntoView({ block: "start" }); }
  $("#opcoes").addEventListener("change", function (e) { K.e[K.etapa] = e.target.value; combo(); var r = $("#opcoes input:checked"); if (r) r.focus({ preventScroll: true }); });
  $("#combo-volta").addEventListener("click", function () { etapa(K.etapa - 1); });
  $("#combo-ir").addEventListener("click", function () {
    if (K.etapa < 2) return etapa(K.etapa + 1);
    K.e.forEach(function (f) { if (f) mudar(f, 1); });
    K.e = ["x-tudo", "", ""]; K.linha = "burguer"; K.etapa = 0; combo(); pintar(); dlg.showModal(); barrinha();
  });

  /* recibo: a maquininha imprime o pedido, o papel rasga ao puxar ou ao enviar */
  var papel = $("#papel"), recibo = $("#recibo"), fase = "", enviou = false, imprime = null, puxa = null, pos = { x: 0, y: 0, r: 0 };
  var RASGA = 74, SEGURA = .24, SOLTO = { x: 0, y: 30, r: -2.2 };
  var motor = (function () { /* linha por linha, com respiros desiguais */
    var n = 21, w = [], i, t = 0, q = [{ transform: "translateY(-100%)", offset: 0 }], s;
    for (i = 0; i < n; i++) w.push(1 + (i * 7 % 5) * .13 + (i === 4 || i === 11 || i === 16 ? .9 : 0));
    s = w.reduce(function (a, b) { return a + b; }, 0);
    w.forEach(function (v, k) {
      var y = "translateY(" + ((k + 1) / n - 1) * 100 + "%)";
      q.push({ transform: y, offset: (t + Math.min(.62, v * .6)) / s }); t += v; q.push({ transform: y, offset: k === n - 1 ? 1 : t / s });
    });
    return q;
  })();
  function por(p, solto) { pos = p; papel.style.transition = solto && !calmo ? "transform .5s cubic-bezier(.3,1.5,.5,1)" : "none"; papel.style.transform = "translate(" + p.x + "px," + p.y + "px) rotate(" + p.r + "deg)"; }
  function mudaFase(f) {
    fase = f; recibo.dataset.fase = f;
    $("#visor-fase").textContent = { imprimindo: "Imprimindo", pronto: "Puxe para rasgar", rasgado: enviou ? "Bom apetite" : "Agora é só enviar" }[f];
    $("#r-outro").textContent = enviou ? "Novo pedido" : "Imprimir de novo";
  }
  function nota() {
    var v = function (n) { return esc(val(n)); }, d = new Date(), l = function (a, b) { return "<p class=\"par\"><span>" + a + "</span><span>" + b + "</span></p>"; };
    var barras = "", k; for (k = 0; k < 55; k++) barras += '<rect x="' + k * 4 + '" width="' + [1.3, 2.6, 1.3, 3.2, 0, 2][(k * 13 + d.getMinutes() + k * k % 7) % 6] + '" height="34"/>';
    var dados = "<p>Nome: " + v("nome") + "</p>" + "<p>Entrega: " + esc(endereco()) + "</p>" + (v("ref") ? "<p>Ref.: " + v("ref") + "</p>" : "") + "<p>Paga na entrega: " + esc(comoPaga()) + "</p>" + (v("obs") ? "<p>Obs.: " + v("obs") + "</p>" : "");
    $("#papel-corpo").innerHTML = "<h3>" + S.nome + "</h3><p class=\"meio\">Rua Lourival de Mendes Ramos, 60</p><hr>" +
      l(d.toLocaleDateString("pt-BR"), d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })) + dados + "<hr>" +
      pedido.map(function (x) { return l(x.q + " " + porId[x.f].n, preco(x).toFixed(2).replace(".", ",")) + (nAdic(x) ? '<p class="extra">+ ' + listaAdic(x) + (x.q > 1 ? " (em cada)" : "") + "</p>" : ""); }).join("") + "<hr>" +
      '<p class="par soma"><span>Total</span><span>' + brl(soma()) + "</span></p>" + "<p>Sem a taxa de entrega</p>" + '<svg viewBox="0 0 220 34" preserveAspectRatio="none" aria-hidden="true">' + barras + '</svg><p class="meio">Falta só enviar no WhatsApp.<br>Não vale como nota fiscal.</p>';
  }
  function imprimir() {
    enviou = false; nota(); $("#visor-total").textContent = brl(soma());
    if (imprime) imprime.cancel(); por({ x: 0, y: 0, r: 0 }); recibo.scrollTop = 0;
    if (calmo || !papel.animate) return mudaFase("pronto");
    mudaFase("imprimindo");
    imprime = papel.animate(motor, { duration: 2300, easing: "linear", fill: "backwards", delay: 200 });
    imprime.onfinish = function () { imprime = null; mudaFase("pronto"); };
  }
  function rasgar() { if (imprime) { imprime.cancel(); imprime = null; } mudaFase("rasgado"); if (navigator.vibrate) navigator.vibrate([8, 14, 12]); }
  function tela(r) { recibo.hidden = !r; dlg.classList.toggle("no-recibo", r); $("#t-sacola").textContent = r ? "Seu pedido" : "Sua sacola"; }
  $("#fechar").addEventListener("click", function () { if (!confere()) return; link(); tela(true); imprimir(); $("#enviar").focus({ preventScroll: true }); });
  $("#enviar").addEventListener("click", function () { enviou = true; try { localStorage.setItem("biju-ultimo", JSON.stringify(pedido.map(function (l) { return { f: l.f, q: l.q, a: l.a }; }))); } catch (e) {} if (fase !== "rasgado") { rasgar(); por(SOLTO, true); } else mudaFase("rasgado"); });
  function zerar() { pedido = []; aberta = 0; campo("obs").value = ""; guardar(); pintar(); } /* nome e endereço ficam para o próximo */
  var certeza;
  function perguntar(sim) { clearTimeout(certeza); $("#apagar").classList.toggle("certeza", sim); $("#apagar span").textContent = sim ? "Toque de novo para apagar" : "Apagar tudo"; if (sim) certeza = setTimeout(perguntar, 4000, false); }
  $("#apagar").addEventListener("click", function () { if (!this.classList.contains("certeza")) return perguntar(true); perguntar(false); zerar(); });
  $("#r-mudar").addEventListener("click", function () { tela(false); });
  $("#r-outro").addEventListener("click", function () {
    if (!enviou) return imprimir();
    zerar(); dlg.close();
  });
  $("#sacola").addEventListener("close", function () { if (imprime) { imprime.cancel(); imprime = null; } tela(false); });
  papel.addEventListener("pointerdown", function (e) {
    if ((fase !== "pronto" && fase !== "rasgado") || puxa || (e.pointerType === "mouse" && e.button)) return;
    papel.setPointerCapture(e.pointerId);
    puxa = { id: e.pointerId, x: e.clientX, y: e.clientY, bx: pos.x, by: pos.y, livre: fase === "rasgado" };
  });
  papel.addEventListener("pointermove", function (e) {
    if (!puxa || puxa.id !== e.pointerId) return;
    var dx = e.clientX - puxa.x, dy = e.clientY - puxa.y;
    if (!puxa.livre && dy > RASGA) { puxa.livre = true; rasgar(); }
    if (puxa.livre) por({ x: puxa.bx + dx, y: puxa.by + dy, r: Math.max(-9, Math.min(9, dx * .035)) });
    else por({ x: dx * .03, y: dy < 0 ? dy * .06 : dy * SEGURA, r: Math.max(-2.4, Math.min(2.4, -dx * .014 * Math.max(0, Math.min(1, dy / RASGA)))) });
  });
  ["pointerup", "pointercancel"].forEach(function (t) { papel.addEventListener(t, function (e) { if (!puxa || puxa.id !== e.pointerId) return; por(puxa.livre ? SOLTO : { x: 0, y: 0, r: 0 }, true); puxa = null; }); });

  /* cliques */
  var dlg = $("#sacola"), menu = $("#menu");
  function foco(raiz, sel, reserva) { var a = raiz.querySelector(sel) || (reserva && raiz.querySelector(reserva)); if (a) a.focus({ preventScroll: true }); } /* o botão foi redesenhado */
  document.addEventListener("click", function (e) {
    var b, t = e.target;
    if ((b = t.closest("[data-add], [data-menos]"))) {
      var add = b.hasAttribute("data-add"), id = add ? b.dataset.add : b.dataset.menos, dentro = b.closest("[data-controle]");
      mudar(id, add ? 1 : -1);
      if (add) avisar(porId[id].n + " na sacola");
      if (dentro) foco($("#lista"), (add ? "[data-add=" : "[data-menos=") + '"' + id + '"]', '[data-add="' + id + '"]');
    } else if ((b = t.closest("[data-lin]"))) {
      var lin = linhaDe(b.dataset.lin), sel = '[data-lin="' + lin.k + '"][data-d="' + b.dataset.d + '"]'; tirar(lin, +b.dataset.d); guardar(); pintar(); foco(dlg, sel, "[data-lin], #ir-cardapio");
    } else if ((b = t.closest("[data-abre]"))) {
      aberta = aberta === +b.dataset.abre ? 0 : +b.dataset.abre; pintar(); foco(dlg, '[data-abre="' + b.dataset.abre + '"]');
    } else if ((b = t.closest("[data-adic]"))) {
      var de = linhaDe(b.dataset.de), x = b.dataset.adic, n = (de.a[x] || 0) + +b.dataset.d; if (n > 0) de.a[x] = n; else delete de.a[x];
      guardar(); pintar(); var q = '[data-adic="' + x + '"]'; foco(dlg, q + '[data-d="' + b.dataset.d + '"]:not(:disabled)', q);
    } else if ((b = t.closest("[data-separar]"))) {
      var velha = linhaDe(b.dataset.separar), so = nova(velha.f, 1, JSON.parse(JSON.stringify(velha.a))); velha.q--; pedido.splice(pedido.indexOf(velha) + 1, 0, so); aberta = so.k;
      guardar(); pintar(); foco(dlg, '[data-abre="' + so.k + '"]'); $('[data-abre="' + so.k + '"]').closest("li").scrollIntoView({ block: "start" });
    } else if ((b = t.closest("[data-capa]"))) capa(+b.dataset.capa);
    else if ((b = t.closest("[data-passo]"))) passar(slide + +b.dataset.passo);
    else if ((b = t.closest("[data-cat]"))) { filtro = b.dataset.cat; $("#busca").value = ""; listar(); if (b.closest("#tira")) scrollTo({ top: $("#lista").getBoundingClientRect().top + scrollY - 104, behavior: "instant" }); }
    else if ((b = t.closest("[data-linha]"))) { K.linha = b.dataset.linha; combo(); }
    else if ((b = t.closest("[data-etapa]"))) etapa(+b.dataset.etapa);
    else if (t.closest("[data-abrir-sacola]")) { aberta = 0; pintar(); dlg.showModal(); barrinha(); carregarRuas(); }
    else if (t.closest("#abre-menu")) menu.showModal();
    else if (t.closest("#fecha-menu") || t.closest("#menu a")) menu.close();
    else if (t === dlg) dlg.close();
  });
  $("#ir-cardapio").addEventListener("click", function () { dlg.close(); $("#cardapio").scrollIntoView(); });
  $("#campos").addEventListener("input", function (e) { if (e.target.value) e.target.removeAttribute("aria-invalid"); $("#falta").hidden = true; if (e.target.name === "pag") $("#pagar").classList.remove("ruim"); guardar(); link(); });

  /* entrada curta ao rolar */
  if ("IntersectionObserver" in window && !calmo) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("visto"); io.unobserve(x.target); } }); }, { threshold: .01, rootMargin: "0px 0px -8% 0px" });
    $$(".entra, .mural img").forEach(function (n) { n.classList.add("espera"); io.observe(n); });
  }
  listar(); combo(); pintar();
  if (voltou) setTimeout(function () { avisar("Seu pedido ficou guardado: " + voltou + (voltou > 1 ? " itens" : " item")); }, $("#carga") ? 1900 : 500);
})();
