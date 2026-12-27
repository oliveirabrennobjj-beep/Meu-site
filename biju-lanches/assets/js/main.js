(function () {
  "use strict";
  var S = window.SITE, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var brl = function (v) { return "R$ " + v.toFixed(2).replace(".", ","); };
  var curto = function (v) { return "R$ " + (v % 1 ? v.toFixed(2).replace(".", ",") : v); };
  var ic = function (n) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var limpo = function (t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/mucarela|muzarela|mozarela/g, "mussarela"); };
  var porId = {}, cat = {};
  S.cardapio.forEach(function (c) { cat[c.id] = c; c.itens.forEach(function (i) { porId[i.f] = i; i.cat = c.nome; }); });
  var palco = function (f, sizes, extra) {
    return '<img src="assets/img/palco/' + f + '-900.webp" srcset="assets/img/palco/' + f + '-560.webp 560w, assets/img/palco/' + f + '-900.webp 900w" sizes="' + sizes + '" alt="' + porId[f].n + '" ' + (extra || "") + ">";
  };
  var zap = function (t) { return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(t); };

  /* contador de entrada: uma vez por visita, sem segurar o clique */
  (function () {
    var c = $("#carga"), visto; try { visto = sessionStorage.getItem("biju-carga"); sessionStorage.setItem("biju-carga", "1"); } catch (e) {}
    if (calmo || visto) { c.remove(); document.documentElement.classList.add("pronto"); return; }
    var n = c.querySelector("b"), t0 = performance.now(), dur = 850;
    (function anda(t) {
      var k = Math.min(1, Math.max(0, (t - t0) / dur)); n.textContent = Math.round((1 - Math.pow(1 - k, 2)) * 100);
      if (k < 1) requestAnimationFrame(anda);
      else { document.documentElement.classList.add("pronto"); c.classList.add("sai"); setTimeout(function () { c.remove(); }, 600); }
    })(t0);
  })();

  /* aberto ou fechado, no horário de Brasília */
  function status() {
    var p = {}; new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), hora = p.hour + ":" + p.minute, h = S.horario, hoje = h.dias.indexOf(dia) >= 0;
    var aberto = hoje && hora >= h.abre && (!h.fecha || hora < h.fecha), prox = dia;
    if (!aberto && !(hoje && hora < h.abre)) do { prox = (prox + 1) % 7; } while (h.dias.indexOf(prox) < 0);
    var nomes = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
    var quando = prox === dia ? "hoje" : prox === (dia + 1) % 7 ? "amanhã" : nomes[prox];
    var e = $("#status"); e.className = "status " + (aberto ? "sim" : "nao");
    e.innerHTML = (aberto ? "aberto" : "fechado") + "<span>" + (aberto ? "desde " + h.abre : "abre " + quando + ", " + h.abre) + "</span>";
  }
  status(); setInterval(status, 60000);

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

  /* sacola */
  var sacola = {};
  try { var g = JSON.parse(localStorage.getItem("biju-sacola")) || {}; Object.keys(g).forEach(function (k) { if (porId[k] && !porId[k].esgotado && g[k] > 0) sacola[k] = Math.min(99, g[k] | 0); }); } catch (e) {}
  var ids = function () { return Object.keys(sacola); };
  var qtd = function () { return ids().reduce(function (s, k) { return s + sacola[k]; }, 0); };
  var soma = function () { return ids().reduce(function (s, k) { return s + sacola[k] * porId[k].p; }, 0); };
  function miolo(i) {
    var q = sacola[i.f] || 0;
    return (q ? '<button type="button" class="quad" data-menos="' + i.f + '" aria-label="Tirar um ' + i.n + '">' + ic("minus") + "</button><b>" + q + "</b>" : "") +
      '<button type="button" class="quad mais" data-add="' + i.f + '" aria-label="Pôr ' + i.n + ' na sacola">' + ic("plus") + "</button>";
  }
  var controle = function (i) { return '<span class="controle" data-controle="' + i.f + '">' + miolo(i) + "</span>"; };
  function mudar(id, d) {
    var q = Math.min(99, (sacola[id] || 0) + d);
    if (q > 0) sacola[id] = q; else delete sacola[id];
    try { localStorage.setItem("biju-sacola", JSON.stringify(sacola)); } catch (e) {}
    pintar();
  }
  function pintar() {
    var q = qtd();
    $("[data-conta]").textContent = q; $(".abre-sacola").classList.toggle("tem", !!q);
    $(".barra").hidden = !q; document.body.classList.toggle("tem-pedido", !!q);
    $("[data-barra-texto]").textContent = "Ver sacola, " + q + (q > 1 ? " itens" : " item");
    $("[data-barra-total]").textContent = brl(soma());
    $$("[data-controle]").forEach(function (c) { c.innerHTML = miolo(porId[c.dataset.controle]); });
    $("#vazia").hidden = !!q; $("#campos").hidden = !q; $("#sacola-pe").hidden = !q;
    $("#total").textContent = brl(soma());
    $("#linhas").innerHTML = ids().map(function (k) {
      var i = porId[k];
      return '<li><img src="assets/img/itens/' + k + '.webp" width="64" height="64" alt=""><div><strong>' + i.n + "</strong><small>" + i.cat + "</small><span>" + brl(i.p * sacola[k]) + "</span></div>" + controle(i) + "</li>";
    }).join("");
    link();
  }
  function link() {
    var v = function (s) { return $(s).value.trim(); };
    var t = ["Olá, Biju Lanches! Quero fazer este pedido:", ""];
    ids().forEach(function (k) { var i = porId[k]; t.push(sacola[k] + "x " + i.n + (k === "egg-cheddar-frango" ? " (frango)" : "") + " - " + brl(i.p * sacola[k])); });
    t.push("", "*Total: " + brl(soma()) + "*");
    if (v("#c-nome")) t.push("", "Nome: " + v("#c-nome"));
    if (v("#c-end")) t.push("Endereço: " + v("#c-end"));
    if (v("#c-obs")) t.push("Observação: " + v("#c-obs"));
    var a = $("#enviar"); a.href = zap(t.join("\n")); a.target = "_blank"; a.rel = "noopener";
  }
  var relogio;
  function avisar(t) { var a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(relogio); relogio = setTimeout(function () { a.classList.remove("on"); }, 2600); }

  /* cardápio em lista */
  var filtro = S.cardapio[0].id;
  $("#cats").innerHTML = S.cardapio.map(function (c) { return '<button type="button" data-cat="' + c.id + '">' + c.nome + "<sup>" + c.itens.length + "</sup></button>"; }).join("") + '<button type="button" data-cat="tudo">Tudo<sup>' + Object.keys(porId).length + "</sup></button>";
  function listar() {
    var b = limpo($("#busca").value.trim()), n = 0;
    $$("#cats button").forEach(function (x) { x.setAttribute("aria-pressed", !b && x.dataset.cat === filtro); });
    $("#lista").innerHTML = S.cardapio.map(function (c) {
      if (!b && filtro !== "tudo" && c.id !== filtro) return "";
      var it = c.itens.filter(function (i) { return !b || limpo(i.n + " " + i.d + " " + c.nome).indexOf(b) >= 0; });
      n += it.length; if (!it.length) return "";
      return '<div class="grupo"><div class="grupo-topo"><h3>' + c.nome + "</h3>" + (c.foto && !b ? '<img src="assets/img/cat/' + c.id + '.webp" width="900" height="640" loading="lazy" alt="">' : "") + "</div><ul>" + it.map(function (i) {
        return '<li class="linha"><button type="button" class="linha-nome" data-ver="' + i.f + '" aria-label="' + i.n + ', ver foto">' + i.n + '</button><span class="pontos"></span><b class="linha-preco">' + curto(i.p) + "</b>" + (i.esgotado ? "<em>acabou</em>" : controle(i)) + (i.d ? "<p>" + i.d + "</p>" : "") + "</li>";
      }).join("") + "</ul></div>";
    }).join("") || '<p class="nada">Nada com esse nome. Tente "bacon", "frango" ou "batata".</p>';
    $("#achados").textContent = b ? n + " itens encontrados" : "";
    esconder();
  }
  $("#busca").addEventListener("input", listar);

  /* foto que aparece perto do nome */
  var espia = $("#espia"), foto = espia.querySelector("img"), aceso = null;
  function mostrar(b, x, y) {
    if (aceso !== b) { if (aceso) aceso.closest(".linha").classList.remove("acesa"); aceso = b; b.closest(".linha").classList.add("acesa"); foto.src = "assets/img/itens/" + b.dataset.ver + ".webp"; }
    var l = espia.offsetWidth, a = espia.offsetHeight;
    espia.style.transform = "translate(" + Math.max(8, Math.min(innerWidth - l - 8, x)) + "px," + Math.max(64, Math.min(innerHeight - a - 8, y)) + "px)";
    espia.classList.add("on");
  }
  function esconder() { if (aceso) aceso.closest(".linha").classList.remove("acesa"); aceso = null; espia.classList.remove("on"); }
  $("#lista").addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var l = e.target.closest(".linha"); if (l && !e.target.closest(".controle")) mostrar(l.querySelector("[data-ver]"), Math.max(e.clientX, l.querySelector("[data-ver]").getBoundingClientRect().right) + 28, e.clientY - espia.offsetHeight / 2); else esconder();
  });
  $("#lista").addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") esconder(); });
  var rolou = scrollY;
  addEventListener("scroll", function () { if (aceso && Math.abs(scrollY - rolou) > 60) esconder(); $(".zap").classList.toggle("on", scrollY > innerHeight * .6); }, { passive: true });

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
    var html = function (f, n, p) { return '<label class="op"><input type="radio" name="op" value="' + f + '"' + (K.e[K.etapa] === f ? " checked" : "") + "><span>" + n + "</span><b>" + p + "</b></label>"; };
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
    K.e = ["x-tudo", "", ""]; K.linha = "burguer"; K.etapa = 0; combo(); pintar(); dlg.showModal();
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
  var esc = function (t) { return t.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function por(p, solto) { pos = p; papel.style.transition = solto && !calmo ? "transform .5s cubic-bezier(.3,1.5,.5,1)" : "none"; papel.style.transform = "translate(" + p.x + "px," + p.y + "px) rotate(" + p.r + "deg)"; }
  function mudaFase(f) {
    fase = f; recibo.dataset.fase = f;
    $("#visor-fase").textContent = { imprimindo: "Imprimindo", pronto: "Puxe para rasgar", rasgado: enviou ? "Bom apetite" : "Agora é só enviar" }[f];
    $("#r-outro").textContent = enviou ? "Novo pedido" : "Imprimir de novo";
  }
  function nota() {
    var v = function (s) { return esc($(s).value.trim()); }, d = new Date(), l = function (a, b) { return "<p class=\"par\"><span>" + a + "</span><span>" + b + "</span></p>"; };
    var barras = "", k; for (k = 0; k < 55; k++) barras += '<rect x="' + k * 4 + '" width="' + [1.3, 2.6, 1.3, 3.2, 0, 2][(k * 13 + d.getMinutes() + k * k % 7) % 6] + '" height="34"/>';
    var dados = (v("#c-nome") ? "<p>Nome: " + v("#c-nome") + "</p>" : "") + (v("#c-end") ? "<p>Entrega: " + v("#c-end") + "</p>" : "") + (v("#c-obs") ? "<p>Obs.: " + v("#c-obs") + "</p>" : "");
    $("#papel-corpo").innerHTML = "<h3>" + S.nome + "</h3><p class=\"meio\">Rua Lourival de Mendes Ramos, 60</p><hr>" +
      l(d.toLocaleDateString("pt-BR"), d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })) + dados + "<hr>" +
      ids().map(function (f) { var i = porId[f]; return l(sacola[f] + " " + i.n, (i.p * sacola[f]).toFixed(2).replace(".", ",")); }).join("") + "<hr>" +
      '<p class="par soma"><span>Total</span><span>' + brl(soma()) + '</span></p><svg viewBox="0 0 220 34" preserveAspectRatio="none" aria-hidden="true">' + barras + '</svg><p class="meio">Falta só enviar no WhatsApp.<br>Não vale como nota fiscal.</p>';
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
  $("#fechar").addEventListener("click", function () { link(); tela(true); imprimir(); $("#enviar").focus({ preventScroll: true }); });
  $("#enviar").addEventListener("click", function () { enviou = true; if (fase !== "rasgado") { rasgar(); por(SOLTO, true); } else mudaFase("rasgado"); });
  $("#r-mudar").addEventListener("click", function () { tela(false); });
  $("#r-outro").addEventListener("click", function () {
    if (!enviou) return imprimir();
    sacola = {}; try { localStorage.removeItem("biju-sacola"); } catch (e) {}
    $("#c-obs").value = ""; pintar(); dlg.close();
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
  document.addEventListener("click", function (e) {
    var b, t = e.target;
    if ((b = t.closest("[data-add], [data-menos]"))) {
      var add = b.hasAttribute("data-add"), id = add ? b.dataset.add : b.dataset.menos, dentro = b.closest("[data-controle]"), naSacola = dlg.contains(b);
      mudar(id, add ? 1 : -1);
      if (add && !naSacola) avisar(porId[id].n + " na sacola");
      if (dentro) { /* o botão foi redesenhado: devolve o foco para quem usa teclado */
        var raiz = naSacola ? dlg : $("#lista");
        var alvo = raiz.querySelector((add ? "[data-add=" : "[data-menos=") + '"' + id + '"]') || raiz.querySelector('[data-add="' + id + '"]') || (naSacola && dlg.querySelector(".quad"));
        if (alvo) alvo.focus({ preventScroll: true });
      }
    } else if ((b = t.closest("[data-ver]"))) {
      if (aceso === b && espia.classList.contains("on") && !matchMedia("(hover: hover)").matches) return esconder();
      var r = b.getBoundingClientRect(); rolou = scrollY;
      mostrar(b, innerWidth - espia.offsetWidth - 20, r.top - espia.offsetHeight - 10 < 64 ? r.bottom + 44 : r.top - espia.offsetHeight - 10);
    } else if ((b = t.closest("[data-capa]"))) capa(+b.dataset.capa);
    else if ((b = t.closest("[data-passo]"))) passar(slide + +b.dataset.passo);
    else if ((b = t.closest("[data-cat]"))) { filtro = b.dataset.cat; $("#busca").value = ""; listar(); }
    else if ((b = t.closest("[data-linha]"))) { K.linha = b.dataset.linha; combo(); }
    else if ((b = t.closest("[data-etapa]"))) etapa(+b.dataset.etapa);
    else if (t.closest("[data-abrir-sacola]")) { pintar(); dlg.showModal(); }
    else if (t.closest("#abre-menu")) menu.showModal();
    else if (t.closest("#fecha-menu") || t.closest("#menu a")) menu.close();
    else if (t === dlg) dlg.close();
    else if (aceso) esconder();
  });
  $("#ir-cardapio").addEventListener("click", function () { dlg.close(); $("#cardapio").scrollIntoView(); });
  ["#c-nome", "#c-end", "#c-obs"].forEach(function (s) { $(s).addEventListener("input", link); });

  /* entrada curta ao rolar */
  if ("IntersectionObserver" in window && !calmo) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("visto"); io.unobserve(x.target); } }); }, { threshold: .01, rootMargin: "0px 0px -8% 0px" });
    $$(".entra, .mural img").forEach(function (n) { n.classList.add("espera"); io.observe(n); });
  }
  listar(); combo(); pintar();
})();
