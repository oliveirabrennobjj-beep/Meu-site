/* Hotel Patropi: lê o config.js e liga as partes que mudam. */
(function () {
  "use strict";
  window.PATROPI_OK = true;
  var S = window.SITE || {};
  var doc = document;
  var root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var esc = function (v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var digitos = function (v) { return String(v || "").replace(/\D/g, ""); };
  var telHref = function (t) { return "tel:+55" + digitos(t); };
  var telefones = Array.isArray(S.telefones) ? S.telefones.filter(Boolean) : [];

  root.classList.toggle("previa", !!S.previa);

  /* WhatsApp */
  function wa(msg) {
    var n = digitos(S.whatsapp);
    if (!n) return "";
    return "https://wa.me/" + n + "?text=" + encodeURIComponent(msg || S.mensagemWhatsApp || "");
  }
  $$("[data-wa]").forEach(function (a) {
    var href = wa(a.getAttribute("data-wa"));
    if (href) {
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener";
    } else if (telefones[0]) {
      a.href = telHref(telefones[0]);
    }
  });

  /* Textos simples */
  var campos = {
    telefone1: telefones[0],
    email: S.email,
    endereco: S.endereco,
    cidade: S.cidade,
    checkin: S.checkin,
    checkout: S.checkout,
    totalQuartos: S.totalQuartos
  };
  $$("[data-campo]").forEach(function (el) {
    var v = campos[el.getAttribute("data-campo")];
    if (v) el.textContent = v;
  });
  if (S.email) $$("[data-email]").forEach(function (a) { a.href = "mailto:" + S.email; });
  if (telefones[0]) $$('a[href^="tel:"]').forEach(function (a) {
    if (a.closest("[data-telefones]")) return;
    if (a.textContent.indexOf(telefones[0]) > -1 || a.querySelector('[data-campo="telefone1"]')) a.href = telHref(telefones[0]);
  });
  $$("[data-href]").forEach(function (a) {
    var v = S[a.getAttribute("data-href")];
    if (v) a.href = v;
  });
  $$("[data-insta]").forEach(function (a) {
    var v = a.getAttribute("data-insta") === "hotel" ? S.instagramHotel : S.instagramChurrascaria;
    if (v) a.href = v;
  });

  /* Lista de telefones (seção Como chegar) */
  var ulTel = $("[data-telefones]");
  if (ulTel && telefones.length) {
    var email = ulTel.querySelector("[data-email]");
    var itemEmail = email ? email.parentNode : null;
    $$("li", ulTel).forEach(function (li) { if (li !== itemEmail) li.remove(); });
    telefones.forEach(function (t) {
      var li = doc.createElement("li");
      li.innerHTML = '<a href="' + telHref(t) + '"><svg aria-hidden="true"><use href="#i-fone"/></svg>' + esc(t) + "</a>";
      ulTel.insertBefore(li, itemEmail);
    });
  }

  /* Formas de pagamento */
  var pag = $("[data-pagamento]");
  if (pag && S.formasPagamento) pag.textContent = S.formasPagamento;

  /* Horários da churrascaria */
  var dl = $("#horarios");
  if (dl && S.churrascaria && Array.isArray(S.churrascaria.horarios) && S.churrascaria.horarios.length) {
    dl.innerHTML = S.churrascaria.horarios.map(function (h) {
      return "<div><dt>" + esc(h.dias) + "</dt><dd>" + esc(h.hora) + "</dd></div>";
    }).join("");
  }

  /* Quartos */
  function frase(itens) {
    var l = (itens || []).filter(Boolean).map(function (t, i) {
      t = String(t).trim();
      if (i > 0 && /^[A-ZÀ-Ý][a-zà-ÿ]/.test(t)) t = t.charAt(0).toLowerCase() + t.slice(1);
      return t;
    });
    if (!l.length) return "";
    var ultimo = l.pop();
    return (l.length ? l.join(", ") + " e " + ultimo : ultimo) + ".";
  }
  var lista = $("#lista-quartos");
  if (lista && Array.isArray(S.quartos) && S.quartos.length) {
    lista.innerHTML = S.quartos.map(function (q) {
      var artigo = /^su[ií]te/i.test(q.nome) ? "da " : "do quarto ";
      var msg = "Olá! Gostaria de saber o valor " + artigo + q.nome + ".";
      var href = wa(msg) || "#reserva";
      var alvo = wa(msg) ? ' target="_blank" rel="noopener"' : "";
      return '<li class="quarto">' +
        "<h3>" + esc(q.nome) + "</h3>" +
        (q.capacidade ? '<p class="quarto__cap">' + esc(q.capacidade) + "</p>" : "") +
        '<p class="quarto__itens">' + esc(frase(q.itens)) + "</p>" +
        '<a class="link-seta" href="' + esc(href) + '"' + alvo + '>Consultar valor<svg class="seta" aria-hidden="true"><use href="#i-seta"/></svg></a>' +
        "</li>";
    }).join("");
  }

  /* Avaliações reais (só aparecem as que têm texto) */
  var av = (S.avaliacoes || []).filter(function (a) { return a && a.texto && String(a.texto).trim(); });
  var ulAv = $("#lista-avaliacoes");
  if (ulAv && av.length) {
    ulAv.innerHTML = av.slice(0, 3).map(function (a) {
      var n = Math.max(1, Math.min(5, Math.round(Number(a.nota) || 5)));
      var estrelas = new Array(n + 1).join('<svg aria-hidden="true"><use href="#i-estrela"/></svg>');
      return '<li class="aval__item">' +
        '<div class="estrelas" role="img" aria-label="Nota ' + n + ' de 5">' + estrelas + "</div>" +
        "<blockquote><p>" + esc(a.texto) + "</p></blockquote>" +
        (a.nome ? '<p class="aval__nome">' + esc(a.nome) + "</p>" : "") +
        "</li>";
    }).join("");
    ulAv.hidden = false;
  }

  /* Modo prévia: nada chega no WhatsApp nem no telefone do hotel */
  var aviso, tAviso;
  function avisar(txt) {
    if (!aviso) {
      aviso = doc.createElement("p");
      aviso.className = "aviso-previa";
      aviso.setAttribute("role", "status");
      doc.body.appendChild(aviso);
    }
    aviso.textContent = txt;
    aviso.classList.add("mostra");
    clearTimeout(tAviso);
    tAviso = setTimeout(function () { aviso.classList.remove("mostra"); }, 4200);
  }
  if (S.previa) {
    doc.addEventListener("click", function (e) {
      var a = e.target.closest("a[href*='wa.me'], a[href^='tel:']");
      if (!a) return;
      e.preventDefault();
      avisar(a.href.indexOf("tel:") === 0
        ? "Prévia do site: quando estiver no ar, este botão liga para a recepção."
        : "Prévia do site: quando estiver no ar, este botão abre o WhatsApp da recepção.");
    }, true);
  }

  /* Barra de reserva: abre o WhatsApp com a mensagem pronta */
  var form = $("#form-reserva");
  if (form) {
    var ent = $("#entrada"), sai = $("#saida"), hosp = $("#hospedes");
    var iso = function (d) { return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
    var maisUmDia = function (v) { var d = new Date(v + "T12:00:00"); d.setDate(d.getDate() + 1); return iso(d); };
    var br = function (v) { return v.split("-").reverse().join("/"); };
    var hoje = new Date();
    ent.min = iso(hoje);
    sai.min = maisUmDia(iso(hoje));

    var erro = function (campo, msg) {
      $("#" + campo.id + "-erro").textContent = msg;
      campo.setAttribute("aria-invalid", "true");
    };
    var limpa = function (campo) {
      var p = $("#" + campo.id + "-erro");
      if (p) p.textContent = "";
      campo.removeAttribute("aria-invalid");
    };

    ent.addEventListener("change", function () {
      limpa(ent);
      if (ent.value) {
        sai.min = maisUmDia(ent.value);
        if (sai.value && sai.value <= ent.value) sai.value = "";
      }
    });
    sai.addEventListener("change", function () { limpa(sai); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      limpa(ent); limpa(sai);
      if (!ent.value) erro(ent, "Escolha a data de entrada.");
      if (!sai.value) erro(sai, "Escolha a data de saída.");
      else if (ent.value && sai.value <= ent.value) erro(sai, "A saída precisa ser depois da entrada.");
      var invalido = form.querySelector('[aria-invalid="true"]');
      if (invalido) { invalido.focus(); return; }

      var n = hosp.value;
      var pessoas = n === "7" ? "mais de 6 pessoas" : n + (n === "1" ? " pessoa" : " pessoas");
      var msg = "Olá! Gostaria de consultar disponibilidade de " + br(ent.value) + " a " + br(sai.value) + " para " + pessoas + ".";
      if (S.previa) { avisar("Prévia do site: quando estiver no ar, abre o WhatsApp da recepção com a mensagem “" + msg + "”"); return; }
      var url = wa(msg);
      if (url) window.open(url, "_blank", "noopener");
      else if (telefones[0]) window.location.href = telHref(telefones[0]);
    });
  }

  /* Entrada guiada: a rolagem leva da fachada até dentro do quarto */
  var passeio = $(".passeio");
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)");
  var tour = null;
  var lim = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var suave = function (v) { v = lim(v); return v * v * (3 - 2 * v); };
  var curva = function (v) { v = lim(v); return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
  var mix = function (a, b, t) { return a + (b - a) * t; };

  function montaPasseio() {
    if (!passeio || calmo.matches) return null;
    root.classList.add("passeio-on");
    var palco = $(".passeio__palco", passeio);
    var nums = function (el, at) { return (el.getAttribute(at) || "").split(" ").map(Number); };
    var cenas = $$(".cena", passeio).map(function (c) {
      var img = c.querySelector("img");
      return {
        el: c, img: img, an: nums(c, "data-ancora"),
        anM: c.hasAttribute("data-ancora-m") ? nums(c, "data-ancora-m") : null,
        foco: nums(c, "data-foco"), zoom: nums(c, "data-zoom"),
        iw: +img.getAttribute("width"), ih: +img.getAttribute("height")
      };
    });
    var faixas = [[0, .36], [.29, .7], [.63, .86]];
    var pontos = $$(".ponto", passeio).map(function (li) { return { el: li, xy: nums(li, "data-xy") }; });
    var trechos = $$("[data-trecho]", passeio).map(function (el) { return { el: el, f: nums(el, "data-trecho") }; });
    var abertura = $(".passeio__abertura", passeio);
    var escuro = $(".passeio__escuro", passeio);
    var veu = $(".passeio__veu", passeio);
    var caps = $$(".passeio__caps li", passeio);
    var linha = $(".passeio__linha span", passeio);
    var rolar = $(".passeio__rolar", passeio);
    var W = 0, H = 0, ini = 0, fim = 1, pedido = false;

    function medir() {
      W = palco.clientWidth; H = palco.clientHeight;
      var retrato = H > W;
      ini = passeio.getBoundingClientRect().top + window.scrollY;
      fim = ini + passeio.offsetHeight - H;
      cenas.forEach(function (c) {
        var s0 = Math.max(W / c.iw, H / c.ih);
        var a = retrato && c.anM ? c.anM : c.an;
        c.dw = c.iw * s0; c.dh = c.ih * s0;
        c.left = (W - c.dw) * a[0]; c.top = (H - c.dh) * a[1];
        c.img.style.cssText = "width:" + c.dw + "px;height:" + c.dh + "px;left:" + c.left + "px;top:" + c.top + "px;transform-origin:0 0";
      });
    }

    /* Põe o ponto de foco da foto no lugar certo, sem deixar borda vazia */
    function posiciona(c, t) {
      var z = mix(c.zoom[0], c.zoom[1], t);
      var natX = c.left + c.foco[0] * c.dw, natY = c.top + c.foco[1] * c.dh;
      var afasta = c.zoom[0] > c.zoom[1];
      var fx = afasta ? mix(W / 2, natX, t) : mix(natX, W / 2, t);
      var fy = afasta ? mix(H / 2, natY, t) : mix(natY, H / 2, t);
      var tx = fx - c.left - c.foco[0] * c.dw * z;
      var ty = fy - c.top - c.foco[1] * c.dh * z;
      tx = Math.min(-c.left, Math.max(W - c.dw * z - c.left, tx));
      ty = Math.min(-c.top, Math.max(H - c.dh * z - c.top, ty));
      c.z = z; c.tx = tx; c.ty = ty;
      c.img.style.transform = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0) scale(" + z.toFixed(4) + ")";
    }

    function mostra(el, o, dy) {
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o > .02 ? "visible" : "hidden";
      if (dy != null) el.style.transform = "translate3d(0," + dy.toFixed(1) + "px,0)";
    }

    function desenha() {
      pedido = false;
      var p = lim(((window.scrollY || window.pageYOffset) - ini) / Math.max(1, fim - ini));
      cenas.forEach(function (c, i) {
        var f = faixas[i];
        posiciona(c, curva((p - f[0]) / (f[1] - f[0])));
        var o = i === 0 ? 1 : suave((p - f[0]) / .07);
        if (i < cenas.length - 1) o *= 1 - suave((p - faixas[i + 1][0]) / .07);
        c.el.style.opacity = o.toFixed(3);
      });
      var bump = function (c) { return Math.max(0, 1 - Math.abs(p - c) / .05); };
      escuro.style.opacity = (Math.max(bump(.325), bump(.665)) * .5).toFixed(3);
      veu.style.opacity = (1 - suave((p - .66) / .2) * .4).toFixed(3);

      var a = 1 - suave((p - .02) / .12);
      mostra(abertura, a, (1 - a) * -40);
      trechos.forEach(function (t) {
        var o = suave((p - t.f[0]) / .05) * (1 - suave((p - (t.f[1] - .05)) / .05));
        mostra(t.el, o, (1 - o) * 18);
      });

      var q = cenas[cenas.length - 1];
      pontos.forEach(function (pt, i) {
        var x = q.left + q.tx + pt.xy[0] * q.dw * q.z;
        var y = q.top + q.ty + pt.xy[1] * q.dh * q.z;
        var dentro = x > 24 && x < W - 24 && y > 120 && y < H - 150;
        var liga = dentro && p > .84 + i * .025;
        pt.el.classList.toggle("on", liga);
        pt.el.classList.toggle("esq", x > W * .6);
        pt.el.style.transform = "translate3d(" + (x > W * .6 ? "calc(" + x.toFixed(0) + "px - 100% + 11px)" : (x - 11).toFixed(0) + "px") + "," + (y - 11).toFixed(0) + "px,0)";
      });

      var cap = p < .325 ? 0 : p < .665 ? 1 : 2;
      caps.forEach(function (li, i) { li.classList.toggle("atual", i === cap); });
      linha.style.transform = "scaleX(" + p.toFixed(4) + ")";
      rolar.style.opacity = (1 - suave(p / .03)).toFixed(3);
    }

    function pede() { if (!pedido) { pedido = true; requestAnimationFrame(desenha); } }
    medir(); desenha();
    window.addEventListener("scroll", pede, { passive: true });
    window.addEventListener("resize", function () { medir(); pede(); });
    window.addEventListener("load", function () { medir(); pede(); });
    return { fim: function () { return fim; } };
  }
  tour = montaPasseio();

  /* Movimento das seções ao rolar (desliga com movimento reduzido) */
  if (!calmo.matches && "IntersectionObserver" in window) {
    /* Títulos sobem palavra por palavra */
    $$("h2.rv").forEach(function (h) {
      var palavras = h.textContent.trim().split(/\s+/);
      h.setAttribute("aria-label", h.textContent.trim());
      h.innerHTML = palavras.map(function (p, i) {
        return '<span class="pal" aria-hidden="true"><span style="--i:' + i + '">' + esc(p) + "</span></span>";
      }).join(" ");
      h.classList.add("palavras");
    });
    /* Itens de lista entram em sequência */
    $$(".comod__lista li, .placa li, .faq details").forEach(function (el, i, todos) {
      var irmaos = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.classList.add("rv");
      el.style.transitionDelay = (irmaos * 70) + "ms";
    });

    var vivos = [];
    var fotos = $$(".foto").filter(function (f) { return !f.closest(".passeio"); }).map(function (f) {
      f.classList.add("mov");
      return { el: f, img: f.querySelector("img"), vel: +(f.getAttribute("data-vel") || 0) };
    });
    var nota = $(".rest__nota");
    if (nota) fotos.push({ el: nota, img: null, vel: -36 });
    var rest = $(".rest");
    var pedidoSec = false;
    var ioMov = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var item = fotos.filter(function (f) { return f.el === e.target; })[0];
        if (!item) return;
        var i = vivos.indexOf(item);
        if (e.isIntersecting && i < 0) vivos.push(item);
        if (!e.isIntersecting && i > -1) vivos.splice(i, 1);
      });
      pedeSec();
    }, { rootMargin: "120px 0px" });
    fotos.forEach(function (f) { ioMov.observe(f.el); });

    var desenhaSec = function () {
      pedidoSec = false;
      var vh = window.innerHeight;
      vivos.forEach(function (f) {
        var r = f.el.getBoundingClientRect();
        var t = lim((vh - r.top) / (vh + r.height));
        if (f.img) f.img.style.transform = "translate3d(0," + ((.5 - t) * 8).toFixed(2) + "%,0) scale(" + (1.2 - .12 * t).toFixed(4) + ")";
        if (f.vel) f.el.style.transform = "translate3d(0," + ((.5 - t) * f.vel).toFixed(1) + "px,0)";
      });
      if (rest) {
        var rr = rest.getBoundingClientRect();
        var e = suave((vh - rr.top) / (vh * .7));
        rest.style.clipPath = e >= 1 ? "" : "inset(0 " + ((1 - e) * 5).toFixed(2) + "vw)";
      }
    };
    var pedeSec = function () { if (!pedidoSec) { pedidoSec = true; requestAnimationFrame(desenhaSec); } };
    window.addEventListener("scroll", pedeSec, { passive: true });
    window.addEventListener("resize", pedeSec);
    pedeSec();
  }

  /* Cabeçalho sólido ao rolar + botão flutuante */
  var cab = $("#cab");
  var botaoWa = $(".wa");
  var rolou = function () {
    var y = window.scrollY || window.pageYOffset;
    var limite = tour ? tour.fim() - 8 : 12;
    cab.classList.toggle("subiu", y > 30);
    cab.classList.toggle("solido", y > limite);
    if (botaoWa) botaoWa.classList.toggle("visivel", y > (tour ? limite : window.innerHeight * 0.55));
  };
  window.addEventListener("scroll", rolou, { passive: true });
  rolou();

  /* Menu do celular */
  var botaoMenu = $(".cab__menu");
  var menu = $("#menu-movel");
  var aberto = false;
  var abrir = function (v) {
    aberto = v;
    doc.body.classList.toggle("menu-aberto", v);
    botaoMenu.setAttribute("aria-expanded", String(v));
    botaoMenu.setAttribute("aria-label", v ? "Fechar menu" : "Abrir menu");
    botaoMenu.querySelector("use").setAttribute("href", v ? "#i-fechar" : "#i-menu");
    menu.inert = !v;
    if (v) cab.classList.remove("solido"); else rolou();
  };
  menu.inert = true;
  botaoMenu.addEventListener("click", function () { abrir(!aberto); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) abrir(false); });
  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && aberto) { abrir(false); botaoMenu.focus(); }
  });
  var largo = window.matchMedia("(min-width: 1081px)");
  var fechaSeLargo = function (e) { if (e.matches && aberto) abrir(false); };
  if (largo.addEventListener) largo.addEventListener("change", fechaSeLargo);

  /* Menu: marca a seção em que a pessoa está */
  var links = $$('.menu a[href^="#"]');
  if ("IntersectionObserver" in window && links.length) {
    var porId = {};
    links.forEach(function (a) { porId[a.getAttribute("href").slice(1)] = a; });
    var ioMenu = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var a = porId[e.target.id];
        if (!a) return;
        if (e.isIntersecting) {
          links.forEach(function (l) { l.removeAttribute("aria-current"); });
          a.setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(porId).forEach(function (id) { var s = doc.getElementById(id); if (s) ioMenu.observe(s); });
  }

  /* Revelar ao rolar */
  var rv = $$(".rv, .rv-foto");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add("visto"); });
  }

  var ano = $("#ano");
  if (ano) ano.textContent = new Date().getFullYear();
})();
