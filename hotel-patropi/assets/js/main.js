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

  /* Quartos: um painel por tipo, escolhido nas abas */
  var quartos = Array.isArray(S.quartos) ? S.quartos.filter(function (q) { return q && q.nome; }) : [];
  var seta = '<svg class="seta" aria-hidden="true"><use href="#i-seta"/></svg>';
  function icone(t) {
    t = t.toLowerCase();
    var id = /cama|beliche/.test(t) ? "cama" : /ar-cond|ar cond/.test(t) ? "ar" : /\btv\b|televis/.test(t) ? "tv" :
      /frigobar/.test(t) ? "frigobar" : /caf[eé]/.test(t) ? "cafe" : /wi-?fi/.test(t) ? "wifi" : "sino";
    return '<svg aria-hidden="true" viewBox="0 0 32 32"><use href="#i-' + id + '"/></svg>';
  }
  function deQuarto(nome) { return /^su[ií]te/i.test(nome) ? "da " + nome : "do quarto " + nome; }
  var paineis = $("#lista-quartos");
  if (paineis && quartos.length) {
    paineis.innerHTML = quartos.map(function (q) {
      var itens = (q.itens || []).filter(Boolean).map(String);
      if (!itens.some(function (t) { return /caf[eé] da manh/i.test(t); })) itens.push("Café da manhã incluso");
      var msg = "Olá! Gostaria de saber o valor " + deQuarto(q.nome) + ".";
      var href = wa(msg) || "#reserva";
      var alvo = wa(msg) ? ' target="_blank" rel="noopener"' : "";
      return '<article class="quarto">' +
        '<div class="quarto__topo"><h3>' + esc(q.nome) + "</h3>" +
        (q.capacidade ? '<p class="quarto__cap">' + esc(q.capacidade) + "</p>" : "") + "</div>" +
        '<ul class="quarto__itens">' + itens.map(function (t) { return "<li>" + icone(t) + esc(t) + "</li>"; }).join("") + "</ul>" +
        '<div class="quarto__acoes">' +
        '<a class="btn btn--mata" href="#reserva" data-quarto="' + esc(q.nome) + '">Reservar este quarto' + seta + "</a>" +
        '<a class="link-seta" href="' + esc(href) + '"' + alvo + ">Consultar valor" + seta + "</a>" +
        "</div></article>";
    }).join("");
  }
  var abas = $(".abas");
  var artigos = paineis ? $$(".quarto", paineis) : [];
  if (abas && artigos.length > 1) {
    abas.innerHTML = artigos.map(function (a, i) {
      a.id = "quarto-" + i;
      a.setAttribute("role", "tabpanel");
      a.setAttribute("aria-labelledby", "aba-" + i);
      a.tabIndex = 0;
      return '<button class="aba" type="button" role="tab" id="aba-' + i + '" aria-controls="quarto-' + i + '" aria-selected="false" tabindex="-1">' +
        esc(a.querySelector("h3").textContent) + "</button>";
    }).join("") + '<span class="abas__linha" aria-hidden="true"></span>';
    abas.hidden = false;
    paineis.classList.add("com-abas");
    var botoesAba = $$(".aba", abas);
    var linhaAba = $(".abas__linha", abas);
    var fotoQ = $(".quartos__foto img");
    var fotoPadrao = fotoQ ? { src: fotoQ.getAttribute("src"), srcset: fotoQ.getAttribute("srcset") } : null;
    var abaAtual = 0;
    var marcaLinha = function () {
      var b = botoesAba[abaAtual];
      linhaAba.style.width = b.offsetWidth + "px";
      linhaAba.style.transform = "translateX(" + b.offsetLeft + "px)";
    };
    var escolheAba = function (i, foco) {
      abaAtual = i;
      botoesAba.forEach(function (b, j) {
        var on = i === j;
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
        artigos[j].hidden = !on;
      });
      if (foco) botoesAba[i].focus();
      marcaLinha();
      var f = quartos[i] && quartos[i].foto;
      if (fotoQ && fotoPadrao) {
        if (f) { fotoQ.removeAttribute("srcset"); fotoQ.src = f; }
        else if (fotoQ.getAttribute("src") !== fotoPadrao.src) { fotoQ.src = fotoPadrao.src; fotoQ.setAttribute("srcset", fotoPadrao.srcset); }
      }
    };
    botoesAba.forEach(function (b, i) { b.addEventListener("click", function () { escolheAba(i); }); });
    abas.addEventListener("keydown", function (e) {
      var i = botoesAba.indexOf(doc.activeElement);
      if (i < 0) return;
      var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: botoesAba.length - 1 }[e.key];
      if (n == null) return;
      e.preventDefault();
      escolheAba((n + botoesAba.length) % botoesAba.length, true);
    });
    escolheAba(0);
    window.addEventListener("resize", marcaLinha);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(marcaLinha);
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

  /* Envia uma mensagem pronta para o WhatsApp da recepção */
  function enviaWa(msg) {
    if (S.previa) { avisar("Prévia do site: quando estiver no ar, abre o WhatsApp da recepção com a mensagem “" + msg + "”"); return; }
    var url = wa(msg);
    if (url) window.open(url, "_blank", "noopener");
    else if (telefones[0]) window.location.href = telHref(telefones[0]);
  }
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)");
  var lim = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

  /* Reserva: calendário de entrada e saída + resumo da estadia */
  var form = $("#form-reserva");
  var calEl = $("#calendario");
  if (form && calEl) {
    var hEnt = $("#entrada"), hSai = $("#saida"), selQ = $("#quarto");
    var outAd = $("#adultos"), outCr = $("#criancas");
    var rEnt = $("#r-entrada"), rSai = $("#r-saida"), rNoites = $("#r-noites"), rAviso = $("#r-aviso");
    if (selQ && quartos.length) {
      selQ.innerHTML = '<option value="">A recepção indica</option>' +
        quartos.map(function (q) { return "<option>" + esc(q.nome) + "</option>"; }).join("");
    }
    var dia0 = function (d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
    var somaDias = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
    var chave = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
    var deChave = function (k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); };
    var br = function (d) { return chave(d).split("-").reverse().join("/"); };
    var fmtMes = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });
    var fmtDia = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    var fmtCurto = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "numeric", month: "short" });
    var semana = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
    var estreito = window.matchMedia("(max-width: 720px)");

    var hoje0 = dia0(new Date());
    var mesMin = new Date(hoje0.getFullYear(), hoje0.getMonth(), 1);
    var mesMax = new Date(hoje0.getFullYear(), hoje0.getMonth() + 11, 1);
    var ultimoDia = new Date(mesMax.getFullYear(), mesMax.getMonth() + 1, 0);
    var mesBase = mesMin, ent = null, sai = null, sobre = null, foco = hoje0;
    var qtdMeses = function () { return estreito.matches ? 1 : 2; };

    calEl.innerHTML =
      '<div class="cal__topo">' +
        '<p class="cal__dica" id="cal-dica" aria-live="polite"></p>' +
        '<div class="cal__nav">' +
          '<button class="cal__ir" type="button" data-ir="-1" aria-label="Mês anterior"><svg class="seta seta--volta" aria-hidden="true"><use href="#i-seta"/></svg></button>' +
          '<button class="cal__ir" type="button" data-ir="1" aria-label="Próximo mês"><svg class="seta" aria-hidden="true"><use href="#i-seta"/></svg></button>' +
        "</div>" +
      "</div>" +
      '<div class="cal__meses"></div>';
    var mesesEl = $(".cal__meses", calEl);
    var dica = $("#cal-dica");
    var irs = $$(".cal__ir", calEl);

    var desenhaCal = function () {
      var html = "";
      for (var k = 0; k < qtdMeses(); k++) {
        var m = new Date(mesBase.getFullYear(), mesBase.getMonth() + k, 1);
        var nome = fmtMes.format(m);
        var dias = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
        var cel = [];
        for (var v = 0; v < m.getDay(); v++) cel.push("<td></td>");
        for (var d = 1; d <= dias; d++) {
          var dt = new Date(m.getFullYear(), m.getMonth(), d);
          cel.push('<td><button class="dia" type="button" data-d="' + chave(dt) + '" tabindex="-1"' +
            (dt < hoje0 ? " disabled" : "") + ">" + d + "</button></td>");
        }
        while (cel.length % 7) cel.push("<td></td>");
        var linhas = "";
        for (var i = 0; i < cel.length; i += 7) linhas += "<tr>" + cel.slice(i, i + 7).join("") + "</tr>";
        html += '<div class="cal__mes">' +
          '<p class="cal__nome" id="cal-m' + k + '">' + esc(nome.charAt(0).toUpperCase() + nome.slice(1)) + "</p>" +
          '<table class="cal__grade" aria-labelledby="cal-m' + k + '"><thead><tr>' +
          semana.map(function (s) { return '<th scope="col" abbr="' + s + '">' + s.charAt(0).toUpperCase() + "</th>"; }).join("") +
          "</tr></thead><tbody>" + linhas + "</tbody></table></div>";
      }
      mesesEl.innerHTML = html;
      irs[0].disabled = mesBase <= mesMin;
      irs[1].disabled = new Date(mesBase.getFullYear(), mesBase.getMonth() + qtdMeses() - 1, 1) >= mesMax;
      marca();
    };

    var visivel = function (d) {
      var fimV = new Date(mesBase.getFullYear(), mesBase.getMonth() + qtdMeses(), 0);
      return d >= mesBase && d <= fimV;
    };

    /* Classes e rótulos de cada dia, sem refazer o calendário */
    var marca = function () {
      var prev = ent && !sai && sobre && sobre > ent ? sobre : null;
      if (!visivel(foco) || foco < hoje0) foco = ent && visivel(ent) ? ent : (visivel(hoje0) ? hoje0 : mesBase);
      $$(".dia", mesesEl).forEach(function (b) {
        var d = deChave(b.getAttribute("data-d"));
        var t = d.getTime();
        var ini = ent && t === ent.getTime();
        var fim = sai && t === sai.getTime();
        var meio = (sai && ent && d > ent && d < sai) || (prev && d > ent && d < prev);
        b.classList.toggle("ini", !!ini);
        b.classList.toggle("fim", !!fim);
        b.classList.toggle("meio", !!meio);
        b.classList.toggle("prev", !!(prev && t === prev.getTime()));
        b.classList.toggle("hoje", t === hoje0.getTime());
        b.parentNode.classList.toggle("faixa", !!(meio || (ini && (sai || prev)) || fim || (prev && t === prev.getTime())));
        b.parentNode.classList.toggle("faixa-ini", !!(ini && (sai || prev)));
        b.parentNode.classList.toggle("faixa-fim", !!(fim || (prev && t === prev.getTime())));
        b.setAttribute("aria-pressed", String(!!(ini || fim)));
        b.setAttribute("aria-label", fmtDia.format(d) + (ini ? ", entrada" : "") + (fim ? ", saída" : "") +
          (t === hoje0.getTime() ? ", hoje" : ""));
        b.tabIndex = t === foco.getTime() ? 0 : -1;
      });
    };

    var noites = function () { return ent && sai ? Math.round((sai - ent) / 864e5) : 0; };
    var capacidade = function (nome) {
      var q = quartos.filter(function (x) { return x.nome === nome; })[0];
      var m = q && String(q.capacidade || "").match(/\d+/);
      return m ? +m[0] : 0;
    };
    var pessoas = function () {
      var a = +outAd.value, c = +outCr.value;
      return a + (a === 1 ? " adulto" : " adultos") + (c ? " e " + c + (c === 1 ? " criança" : " crianças") : "");
    };

    var atualiza = function () {
      hEnt.value = ent ? chave(ent) : "";
      hSai.value = sai ? chave(sai) : "";
      rEnt.textContent = ent ? fmtCurto.format(ent) : "Escolha no calendário";
      rSai.textContent = sai ? fmtCurto.format(sai) : "—";
      var n = noites();
      rNoites.textContent = n ? n + (n === 1 ? " noite" : " noites") + ", " + pessoas() : "";
      dica.textContent = !ent ? "Escolha a data de entrada" : !sai ? "Agora escolha a data de saída" : "Datas escolhidas. Confira o resumo e envie.";
      var cap = capacidade(selQ.value), total = +outAd.value + +outCr.value;
      rAviso.classList.remove("erro");
      rAviso.textContent = cap && total > cap
        ? "A " + selQ.value + " recebe até " + cap + " pessoas. A recepção indica a melhor opção para " + total + "."
        : "";
      marca();
    };

    mesesEl.addEventListener("click", function (e) {
      var b = e.target.closest(".dia");
      if (!b || b.disabled) return;
      var d = deChave(b.getAttribute("data-d"));
      if (!ent || sai || d <= ent) { ent = d; sai = null; } else { sai = d; }
      foco = d;
      atualiza();
    });
    mesesEl.addEventListener("mouseover", function (e) {
      var b = e.target.closest(".dia");
      var d = b && !b.disabled ? deChave(b.getAttribute("data-d")) : null;
      if ((d && sobre && d.getTime() === sobre.getTime()) || (!d && !sobre)) return;
      sobre = d;
      if (ent && !sai) marca();
    });
    mesesEl.addEventListener("mouseleave", function () { sobre = null; if (ent && !sai) marca(); });

    var vaiPara = function (d) {
      if (d < hoje0) d = hoje0;
      if (d > ultimoDia) d = ultimoDia;
      foco = d;
      if (!visivel(d)) {
        mesBase = d < mesBase ? new Date(d.getFullYear(), d.getMonth(), 1)
          : new Date(d.getFullYear(), d.getMonth() - qtdMeses() + 1, 1);
        desenhaCal();
      } else marca();
      sobre = d;
      if (ent && !sai) marca();
      var b = mesesEl.querySelector('[data-d="' + chave(d) + '"]');
      if (b) b.focus();
    };
    mesesEl.addEventListener("keydown", function (e) {
      var b = e.target.closest(".dia");
      if (!b) return;
      var d = deChave(b.getAttribute("data-d"));
      var passo = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      var alvo = passo != null ? somaDias(d, passo)
        : e.key === "Home" ? somaDias(d, -d.getDay())
        : e.key === "End" ? somaDias(d, 6 - d.getDay())
        : e.key === "PageUp" ? new Date(d.getFullYear(), d.getMonth() - 1, d.getDate())
        : e.key === "PageDown" ? new Date(d.getFullYear(), d.getMonth() + 1, d.getDate()) : null;
      if (!alvo) return;
      e.preventDefault();
      vaiPara(alvo);
    });
    irs.forEach(function (b) {
      b.addEventListener("click", function () {
        mesBase = new Date(mesBase.getFullYear(), mesBase.getMonth() + +b.getAttribute("data-ir"), 1);
        if (mesBase < mesMin) mesBase = mesMin;
        desenhaCal();
      });
    });
    if (estreito.addEventListener) estreito.addEventListener("change", desenhaCal);

    /* Adultos e crianças */
    $$(".contador", form).forEach(function (c) {
      var out = c.querySelector("output");
      var min = +c.getAttribute("data-min"), max = +c.getAttribute("data-max");
      var btns = $$(".contador__btn", c);
      var ajusta = function () {
        var v = +out.value;
        btns[0].setAttribute("aria-disabled", String(v <= min));
        btns[1].setAttribute("aria-disabled", String(v >= max));
      };
      btns.forEach(function (b) {
        b.addEventListener("click", function () {
          var v = +out.value + +b.getAttribute("data-passo");
          if (v < min || v > max) return;
          out.value = v;
          ajusta();
          atualiza();
        });
      });
      ajusta();
    });
    selQ.addEventListener("change", atualiza);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!ent || !sai) {
        rAviso.textContent = !ent ? "Escolha a data de entrada no calendário." : "Escolha a data de saída no calendário.";
        rAviso.classList.add("erro");
        var alvo = mesesEl.querySelector('.dia[tabindex="0"]');
        if (alvo) alvo.focus();
        return;
      }
      var q = selQ.value;
      var oQue = !q ? "um quarto" : /^su[ií]te/i.test(q) ? "a " + q : "o quarto " + q;
      var n = noites();
      enviaWa("Olá! Gostaria de reservar " + oQue + " de " + br(ent) + " a " + br(sai) + " (" + n +
        (n === 1 ? " noite" : " noites") + ") para " + pessoas() + ". Pode me passar o valor?");
    });

    /* "Reservar este quarto" leva ao calendário com o quarto já escolhido */
    doc.addEventListener("click", function (e) {
      var a = e.target.closest("[data-quarto]");
      if (!a) return;
      e.preventDefault();
      selQ.value = a.getAttribute("data-quarto");
      atualiza();
      $("#reserva").scrollIntoView({ behavior: calmo.matches ? "auto" : "smooth", block: "start" });
      var campoQ = $(".resumo__quarto");
      campoQ.classList.remove("pisca");
      void campoQ.offsetWidth;
      campoQ.classList.add("pisca");
      setTimeout(function () {
        var alvo = mesesEl.querySelector('.dia[tabindex="0"]');
        if (alvo) alvo.focus({ preventScroll: true });
      }, calmo.matches ? 0 : 750);
    });

    desenhaCal();
    atualiza();
  }

  /* "Ainda em dúvida?": mensagem livre para o WhatsApp */
  var fMsg = $("#form-msg");
  if (fMsg) {
    var tMsg = $("#msg-texto"), eMsg = $("#msg-texto-erro");
    tMsg.addEventListener("input", function () { eMsg.textContent = ""; tMsg.removeAttribute("aria-invalid"); });
    fMsg.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!tMsg.value.trim()) {
        eMsg.textContent = "Escreva sua mensagem.";
        tMsg.setAttribute("aria-invalid", "true");
        tMsg.focus();
        return;
      }
      var nome = $("#msg-nome").value.trim();
      enviaWa("Olá!" + (nome ? " Sou " + nome + "." : "") + " Assunto: " + $("#msg-assunto").value + ". " + tMsg.value.trim());
    });
  }

  /* Copiar endereço */
  var copiar = $("[data-copiar]");
  if (copiar && navigator.clipboard && window.isSecureContext) {
    copiar.hidden = false;
    copiar.addEventListener("click", function () {
      var txt = [S.endereco, S.cidade].filter(Boolean).join(", ");
      navigator.clipboard.writeText(txt).then(
        function () { avisar("Endereço copiado: " + txt); },
        function () { avisar("Não deu para copiar. O endereço é: " + txt); });
    });
  }

  /* Entrada guiada: a rolagem leva da fachada até dentro do quarto */
  var passeio = $(".passeio");
  var tour = null;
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
    /* Títulos sobem palavra por palavra (o itálico de destaque continua) */
    $$("h2.rv").forEach(function (h) {
      var palavras = [], junta = false;
      (function anda(nodo, it) {
        Array.prototype.forEach.call(nodo.childNodes, function (n) {
          if (n.nodeType === 1) { anda(n, it || n.tagName === "EM"); return; }
          if (n.nodeType !== 3) return;
          n.nodeValue.split(/(\s+)/).forEach(function (s) {
            if (!s) return;
            if (/^\s+$/.test(s)) { junta = false; return; }
            var html = it ? "<em>" + esc(s) + "</em>" : esc(s);
            if (junta && palavras.length) palavras[palavras.length - 1] += html; else palavras.push(html);
            junta = true;
          });
        });
      })(h, false);
      h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());
      h.innerHTML = palavras.map(function (p, i) {
        return '<span class="pal" aria-hidden="true"><span style="--i:' + i + '">' + p + "</span></span>";
      }).join(" ");
      h.classList.add("palavras");
    });

    /* Números contam até o valor quando aparecem */
    var ioNum = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        ioNum.unobserve(e.target);
        var el = e.target, txt = el.getAttribute("data-final"), m = txt.match(/^([\d.,]+)(.*)$/);
        var dec = /,\d+$/.test(m[1]) ? m[1].split(",")[1].length : 0;
        var alvo = parseFloat(m[1].replace(/\./g, "").replace(",", "."));
        var fmt = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
        var t0 = 0;
        var passo = function (t) {
          if (!t0) t0 = t;
          var k = lim((t - t0) / 1400);
          el.textContent = k < 1 ? fmt.format(alvo * (1 - Math.pow(1 - k, 3))) + m[2] : txt;
          if (k < 1) requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
      });
    }, { threshold: .6 });
    $$(".numeros dd, .rest__nota strong, .aval__nota strong").forEach(function (el) {
      var txt = el.textContent.trim(), m = txt.match(/^([\d.,]+)(.*)$/);
      if (!m) return;
      el.setAttribute("data-final", txt);
      el.classList.add("conta");
      el.textContent = "0" + (/,\d+$/.test(m[1]) ? ",0" : "") + m[2];
      ioNum.observe(el);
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
