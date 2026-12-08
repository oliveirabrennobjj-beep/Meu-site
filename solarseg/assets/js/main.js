/*
  SolarSeg — comportamento do site.
  Lê os dados de config.js (window.SITE), liga os botões de WhatsApp e cuida das animações.
  Sem bibliotecas. Respeita "reduzir movimento" do sistema.
*/
{
  const S = window.SITE || {};
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Links e dados do config ---------- */
  const numero = String(S.WHATSAPP_NUMBER || '').replace(/\D/g, '');
  const linkWhats = (msg) =>
    numero ? `https://wa.me/${numero}?text=${encodeURIComponent(msg || S.mensagemWhatsApp || '')}` : '';
  const local = [S.endereco, `${S.cidade || ''}${S.estado ? ', ' + S.estado : ''}`].filter(Boolean).join(' · ');
  const mapa = S.mapaUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(['SolarSeg', S.endereco, S.cidade, S.estado].filter(Boolean).join(' '))}`;
  const busca = (rede) =>
    `https://www.google.com/search?q=${encodeURIComponent(`SolarSeg ${S.cidade || ''} ${rede}`)}`;
  const abreFora = (a, url) => { a.href = url; a.target = '_blank'; a.rel = 'noopener'; };

  $$('[data-wa]').forEach((a) => { const url = linkWhats(a.dataset.msg); if (url) abreFora(a, url); });
  $$('[data-map]').forEach((a) => abreFora(a, mapa));
  $$('[data-reviews]').forEach((a) => abreFora(a, S.avaliacoesUrl || mapa));
  // Rede sem link no config: leva a uma busca pela SolarSeg, para o botão nunca ficar sem ação.
  $$('[data-social]').forEach((a) => {
    const rede = a.dataset.social;
    abreFora(a, S[rede] || busca(rede));
  });
  $$('[data-field]').forEach((el) => {
    const campo = el.dataset.field;
    if (campo === 'local') el.textContent = local;
    else if (campo === 'historia') { if (S.historia) { el.textContent = S.historia; el.hidden = false; } }
    else if (S[campo]) el.textContent = campo === 'nome' ? S.nome + '.' : S[campo];
  });
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- Modo prévia: nada chega no WhatsApp da SolarSeg ---------- */
  let aviso;
  let tempoAviso;
  const avisar = (txt) => {
    if (!aviso) {
      aviso = document.createElement('p');
      aviso.className = 'aviso-previa';
      aviso.setAttribute('role', 'status');
      document.body.append(aviso);
    }
    aviso.textContent = txt;
    aviso.classList.add('is-on');
    clearTimeout(tempoAviso);
    tempoAviso = setTimeout(() => aviso.classList.remove('is-on'), 4200);
  };
  if (S.previa) {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href*="wa.me"]');
      if (!a) return;
      e.preventDefault();
      avisar('Prévia do site: quando estiver no ar, este botão abre o WhatsApp da SolarSeg.');
    }, true);
  }

  /* ---------- Títulos: cada palavra sobe de dentro de uma máscara ---------- */
  $$('[data-split]').forEach((h) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((ch) => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const w = document.createElement('span');
            const inner = document.createElement('span');
            w.className = 'w';
            w.style.setProperty('--wi', i++);
            inner.textContent = part;
            w.append(inner);
            frag.append(w);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1) walk(ch);
      });
    };
    walk(h);
  });

  /* ---------- Cascata: atraso progressivo nos filhos ---------- */
  $$('[data-stagger]').forEach((p) => {
    [...p.children].filter((c) => c.hasAttribute('data-reveal')).forEach((c, i) => c.style.setProperty('--i', i));
  });

  /* ---------- Contadores (5,0) ---------- */
  const fmt = (v, d) => v.toFixed(d).replace('.', ',');
  const contar = (el) => {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const alvo = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || '0', 10);
    if (reduce) { el.textContent = fmt(alvo, dec); return; }
    const t0 = performance.now();
    const dur = 1500;
    const passo = (t) => {
      const p = clamp((t - t0) / dur, 0, 1);
      el.textContent = fmt(alvo * (1 - Math.pow(1 - p, 3)), dec);
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };
  if (!reduce) $$('[data-count]').forEach((el) => { el.textContent = fmt(0, parseInt(el.dataset.decimals || '0', 10)); });

  /* ---------- Entrada do topo ---------- */
  let entrou = false;
  const entrada = () => {
    if (entrou) return;
    entrou = true;
    root.classList.add('is-ready');
    $$('.hero [data-count]').forEach((el) => setTimeout(() => contar(el), reduce ? 0 : +(el.dataset.delay || 0)));
    // depois da entrada, devolve aos botões as transições normais de hover
    setTimeout(() => {
      root.classList.add('entered');
      $$('[data-enter]').forEach((el) => el.removeAttribute('data-enter'));
    }, reduce ? 0 : 3000);
  };
  const heroImg = $('.hero__media img');
  if (reduce) entrada();
  else {
    const vai = () => requestAnimationFrame(() => requestAnimationFrame(entrada));
    if (heroImg && !heroImg.complete) {
      heroImg.addEventListener('load', vai, { once: true });
      heroImg.addEventListener('error', vai, { once: true });
      setTimeout(vai, 1400);
    } else vai();
  }

  /* ---------- Revelar ao rolar (uma vez só) ---------- */
  const mostrar = (el) => {
    el.classList.add('is-in');
    $$('[data-count]', el).forEach(contar);
    if (el.hasAttribute('data-reveal')) {
      const atraso = parseFloat(getComputedStyle(el).getPropertyValue('--i') || '0') * 90;
      setTimeout(() => { el.removeAttribute('data-reveal'); }, 1300 + atraso);
    }
  };
  const alvos = $$('[data-reveal], [data-split], .footer__word, .reviews [data-count], .about [data-count]');
  if (reduce || !('IntersectionObserver' in window)) {
    alvos.forEach(mostrar);
  } else {
    const obsRevelar = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        obsRevelar.unobserve(e.target);
        mostrar(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    alvos.forEach((el) => obsRevelar.observe(el));
  }

  /* ---------- Menu ---------- */
  const nav = $('#nav');
  const burger = $('.nav__burger');
  const menu = $('#menu');
  const abrirMenu = () => {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Fechar menu');
    nav.classList.add('menu-on');
    document.body.classList.add('no-scroll');
  };
  const fecharMenu = (voltarFoco) => {
    if (burger.getAttribute('aria-expanded') !== 'true') return;
    menu.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menu');
    nav.classList.remove('menu-on');
    document.body.classList.remove('no-scroll');
    setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 450);
    if (voltarFoco) burger.focus();
  };
  burger.addEventListener('click', () => (burger.getAttribute('aria-expanded') === 'true' ? fecharMenu() : abrirMenu()));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => fecharMenu()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharMenu(true); });

  /* ---------- Processo: rolagem horizontal presa à rolagem da página ---------- */
  const proc = $('.process');
  const trilho = $('.process__track');
  const janela = $('.process__viewport');
  const barra = $('.process__progress span');
  const dica = $('.process__hint');
  let pinado = false;
  let distancia = 0;
  const montarProcesso = () => {
    const quer = !reduce && window.innerWidth > 900 && window.innerHeight > 560;
    trilho.style.transform = '';
    if (quer) {
      proc.classList.remove('process--swipe');
      distancia = Math.max(0, trilho.scrollWidth - root.clientWidth);
      pinado = distancia > 0;
      proc.style.height = pinado ? `${window.innerHeight + distancia}px` : '';
      if (dica) dica.firstChild.textContent = 'Continue rolando para explorar ';
    } else {
      pinado = false;
      proc.classList.add('process--swipe');
      proc.style.height = '';
      if (dica) dica.firstChild.textContent = 'Arraste para o lado ';
    }
  };
  const moverProcesso = () => {
    if (!pinado) return;
    const r = proc.getBoundingClientRect();
    const p = clamp(-r.top / distancia, 0, 1);
    trilho.style.transform = `translate3d(${(-p * distancia).toFixed(1)}px,0,0)`;
    barra.style.transform = `scaleX(${p.toFixed(4)})`;
  };
  janela.addEventListener('scroll', () => {
    if (pinado) return;
    const max = janela.scrollWidth - janela.clientWidth;
    barra.style.transform = `scaleX(${max > 0 ? (janela.scrollLeft / max).toFixed(4) : 0})`;
  }, { passive: true });

  /* ---------- Parallax leve nas fotos grandes ---------- */
  const paralaxe = $$('[data-parallax]');
  const moverParalaxe = () => {
    if (reduce || window.innerWidth <= 900) { paralaxe.forEach((el) => { el.style.transform = ''; }); return; }
    const vh = window.innerHeight;
    paralaxe.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const y = clamp(-(r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.parallax), -40, 40);
      el.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
    });
  };

  /* ---------- Menu sólido, link da seção atual, botão flutuante ---------- */
  const fab = $('.fab');
  const linksNav = $$('.nav__links a');
  const secoes = linksNav.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const marcarSecao = () => {
    const linha = window.innerHeight * 0.35;
    // a seção que começou por último acima da linha (a ordem do menu não é a da página)
    let atual = secoes[0];
    let maior = -Infinity;
    secoes.forEach((s) => {
      const t = s.getBoundingClientRect().top;
      if (t <= linha && t > maior) { maior = t; atual = s; }
    });
    linksNav.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === `#${atual.id}`));
  };

  let agendado = false;
  const aoRolar = () => {
    agendado = false;
    const y = window.scrollY;
    nav.classList.toggle('nav--solid', y > 40);
    fab.classList.toggle('is-visible', y > window.innerHeight * 0.7);
    moverParalaxe();
    moverProcesso();
    marcarSecao();
  };
  const pedir = () => { if (!agendado) { agendado = true; requestAnimationFrame(aoRolar); } };
  window.addEventListener('scroll', pedir, { passive: true });
  let tempoResize;
  window.addEventListener('resize', () => {
    clearTimeout(tempoResize);
    tempoResize = setTimeout(() => {
      if (window.innerWidth > 1024) fecharMenu();
      montarProcesso();
      atualizarSetas();
      aoRolar();
    }, 120);
  });

  /* ---------- Avaliações: carrossel com setas e arrastar ---------- */
  const car = $('[data-carousel]');
  const antes = $('[data-carousel-prev]');
  const depois = $('[data-carousel-next]');
  const passo = () => {
    const c = car.firstElementChild;
    return c.getBoundingClientRect().width + (parseFloat(getComputedStyle(car).columnGap) || 0);
  };
  const ir = (dir) => car.scrollBy({ left: dir * passo(), behavior: reduce ? 'auto' : 'smooth' });
  function atualizarSetas() {
    antes.disabled = car.scrollLeft < 4;
    depois.disabled = car.scrollLeft + car.clientWidth >= car.scrollWidth - 4;
  }
  antes.addEventListener('click', () => ir(-1));
  depois.addEventListener('click', () => ir(1));
  car.addEventListener('scroll', () => requestAnimationFrame(atualizarSetas), { passive: true });
  car.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); ir(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); ir(-1); }
  });
  // arrastar com o mouse (no toque o navegador já desliza sozinho)
  let arrasto = null;
  car.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    arrasto = { x: e.clientX, left: car.scrollLeft, moveu: false };
  });
  car.addEventListener('pointermove', (e) => {
    if (!arrasto) return;
    const dx = e.clientX - arrasto.x;
    if (!arrasto.moveu && Math.abs(dx) > 6) {
      arrasto.moveu = true;
      car.classList.add('is-dragging');
      car.setPointerCapture(e.pointerId);
    }
    if (arrasto.moveu) car.scrollLeft = arrasto.left - dx;
  });
  const soltar = () => {
    if (!arrasto) return;
    const moveu = arrasto.moveu;
    arrasto = null;
    car.classList.remove('is-dragging');
    if (moveu) {
      const p = passo();
      car.scrollTo({ left: Math.round(car.scrollLeft / p) * p, behavior: reduce ? 'auto' : 'smooth' });
      car.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); }, { capture: true, once: true });
    }
  };
  car.addEventListener('pointerup', soltar);
  car.addEventListener('pointercancel', soltar);
  car.addEventListener('dragstart', (e) => e.preventDefault());

  /* ---------- Formulário: monta a mensagem e abre o WhatsApp ---------- */
  const form = $('#form');
  const nome = $('#f-nome');
  const erroNome = $('#f-nome-err');
  const pronto = $('#form-done');
  const linkPronto = $('#form-link');
  nome.addEventListener('input', () => { nome.removeAttribute('aria-invalid'); erroNome.textContent = ''; });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const dados = new FormData(form);
    const n = String(dados.get('nome') || '').trim();
    if (!n) {
      nome.setAttribute('aria-invalid', 'true');
      erroNome.textContent = 'Escreva seu nome para a SolarSeg saber com quem está falando.';
      nome.focus();
      return;
    }
    const bairro = String(dados.get('bairro') || '').trim();
    const conta = String(dados.get('conta') || '');
    const msg = String(dados.get('mensagem') || '').trim();
    const linhas = [
      `Olá, SolarSeg! Meu nome é ${n}.`,
      `Quero simular energia solar para: ${dados.get('tipo') || 'Casa'}.`,
      bairro && `Bairro/cidade: ${bairro}.`,
      conta ? `Conta de luz média: ${conta}.` : 'Vou mandar a foto da minha conta de luz.',
      msg,
    ].filter(Boolean);
    const url = linkWhats(linhas.join('\n'));
    if (S.previa) {
      avisar('Prévia do site: quando estiver no ar, a mensagem abaixo vai direto para o WhatsApp da SolarSeg.');
      linkPronto.removeAttribute('href');
      linkPronto.textContent = linhas.join(' ');
      pronto.firstChild.textContent = 'Mensagem montada: ';
      pronto.hidden = false;
      return;
    }
    if (!url) {
      linkPronto.removeAttribute('href');
      linkPronto.textContent = 'o número de WhatsApp ainda não foi configurado';
      pronto.hidden = false;
      return;
    }
    abreFora(linkPronto, url);
    pronto.hidden = false;
    try { window.open(url, '_blank'); } catch (err) { /* o link acima continua disponível */ }
  });

  /* ---------- Voltar ao topo ---------- */
  $('[data-totop]').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    $('.nav__brand').focus({ preventScroll: true });
  });

  /* ---------- Início ---------- */
  montarProcesso();
  atualizarSetas();
  aoRolar();
  window.addEventListener('load', () => { montarProcesso(); aoRolar(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { montarProcesso(); aoRolar(); });
}
