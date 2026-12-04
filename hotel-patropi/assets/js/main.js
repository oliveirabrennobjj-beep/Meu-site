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

  /* Cabeçalho sólido ao rolar + botão flutuante */
  var cab = $("#cab");
  var botaoWa = $(".wa");
  var rolou = function () {
    var y = window.scrollY || window.pageYOffset;
    cab.classList.toggle("solido", y > 12);
    if (botaoWa) botaoWa.classList.toggle("visivel", y > window.innerHeight * 0.55);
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
