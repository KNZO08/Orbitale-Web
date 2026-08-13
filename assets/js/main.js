/* ═══════════════════════════════════════════════════════════
   Orbitalweb — comportements
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* Où envoyer le formulaire. Laissez vide et le site bascule
     automatiquement sur l'ouverture du logiciel de messagerie. */
  var FORM_ENDPOINT = '';
  var CONTACT_EMAIL = 'contact@orbitalweb.fr';

  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ─── 1. Langue ─────────────────────────────────────────── */
  var DICT = window.ORBITAL_I18N || {};
  var SUPPORTED = ['fr', 'es', 'en'];
  var lang = 'fr';

  function detectLang() {
    try {
      var saved = localStorage.getItem('orbitalweb.lang');
      if (SUPPORTED.indexOf(saved) > -1) return saved;
    } catch (e) { /* stockage indisponible : on retombe sur le navigateur */ }

    var list = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || 'fr'];

    for (var i = 0; i < list.length; i++) {
      var code = String(list[i]).toLowerCase().split('-')[0];
      if (SUPPORTED.indexOf(code) > -1) return code;
    }
    /* Toute autre langue reçoit l'anglais : plus lisible que le français. */
    return 'en';
  }

  function applyLang(next) {
    var dict = DICT[next];
    if (!dict) return;
    lang = next;

    $$('[data-i18n]').forEach(function (el) {
      var v = dict[el.getAttribute('data-i18n')];
      if (typeof v === 'string') el.textContent = v;
    });

    $$('[data-i18n-placeholder]').forEach(function (el) {
      var v = dict[el.getAttribute('data-i18n-placeholder')];
      if (typeof v === 'string') el.setAttribute('placeholder', v);
    });

    document.documentElement.lang = next;
    if (dict['meta.title']) document.title = dict['meta.title'];
    var desc = $('meta[name="description"]');
    if (desc && dict['meta.desc']) desc.setAttribute('content', dict['meta.desc']);

    $$('.lang__btn').forEach(function (b) {
      var on = b.getAttribute('data-lang') === next;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    try { localStorage.setItem('orbitalweb.lang', next); } catch (e) { /* rien à faire */ }
  }

  $$('.lang__btn').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang')); });
  });

  applyLang(detectLang());

  /* ─── 2. Marqueur orbital (hero) ────────────────────────── */
  /* Un seul point qui parcourt l'orbite extérieure. Les ellipses
     elles-mêmes sont dimensionnées en CSS : rien à recalculer ici. */
  var ring   = $('.orbit');
  var marker = $('.marker');
  var raf = null, running = false;

  function place(now) {
    if (!ring || !marker) return;
    var rx = ring.offsetWidth / 2;
    var ry = ring.offsetHeight / 2;
    var cx = ring.offsetLeft;
    var cy = ring.offsetTop;
    var tilt = (parseFloat(ring.getAttribute('data-tilt')) || 0) * Math.PI / 180;

    var a = now * 0.00016;
    var x = rx * Math.cos(a);
    var y = ry * Math.sin(a);

    marker.style.transform =
      'translate(' +
      (cx + x * Math.cos(tilt) - y * Math.sin(tilt)) + 'px,' +
      (cy + x * Math.sin(tilt) + y * Math.cos(tilt)) + 'px) translate(-50%,-50%)';
  }

  function loop(now) { place(now); raf = requestAnimationFrame(loop); }

  function startOrbit() {
    if (running || !marker) return;
    running = true;
    if (reduced.matches) { place(2000); return; }
    raf = requestAnimationFrame(loop);
  }

  function stopOrbit() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }

  if (marker) {
    place(performance.now());
    startOrbit();

    /* On arrête le calcul quand le hero sort de l'écran ou l'onglet passe en fond. */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries[0].isIntersecting ? startOrbit() : stopOrbit();
      }, { threshold: 0 }).observe(ring.parentNode);
    }
    document.addEventListener('visibilitychange', function () {
      document.hidden ? stopOrbit() : startOrbit();
    });
  }

  /* ─── 3. Barre de navigation ────────────────────────────── */
  var nav = $('#nav');
  var bar = $('.nav__progress i');
  var burger = $('.burger');
  var menu = $('#menu');
  var sections = $$('main section[id]');
  var navLinks = $$('.nav__links a');

  function onScroll() {
    var y = window.scrollY;
    if (nav) nav.classList.toggle('is-stuck', y > 40);

    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
    }

    var current = '';
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= 140) current = sections[i].id;
    }
    navLinks.forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
    });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });
  onScroll();

  /* menu mobile */
  function setMenu(open) {
    if (!menu || !burger) return;
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
  }
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 1080) setMenu(false);
  });

  /* ─── 4. Révélation au défilement ───────────────────────── */
  var groups = [
    ['.head', 0],
    ['.card', 70],
    ['.phase', 60],
    ['.tele', 60],
    ['.work', 80],
    ['.plan', 80],
    ['.qa', 30],
    ['.contact__intro', 0],
    ['.form', 90]
  ];

  if ('IntersectionObserver' in window && !reduced.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { threshold: .12, rootMargin: '0px 0px -8% 0px' });

    groups.forEach(function (g) {
      $$(g[0]).forEach(function (el, i) {
        el.classList.add('reveal');
        el.style.setProperty('--d', Math.min(i * g[1], 320) + 'ms');
        io.observe(el);
      });
    });
  }

  /* ─── 5. Compteurs de télémétrie ────────────────────────── */
  var counters = $$('.tele__n');
  if (counters.length && 'IntersectionObserver' in window && !reduced.matches) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        cio.unobserve(el);
        var end = parseInt(el.getAttribute('data-count'), 10) || 0;
        var suffix = el.getAttribute('data-suffix') || '';
        var t0 = null;
        (function step(ts) {
          if (t0 === null) t0 = ts;
          var p = Math.min((ts - t0) / 1100, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(end * eased) + suffix;
          if (p < 1) requestAnimationFrame(step);
        })(performance.now());
      });
    }, { threshold: .5 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* ─── 6. Formulaire de contact ──────────────────────────── */
  var form = $('#form');
  var status = $('#form-status');

  function t(key) {
    return (DICT[lang] && DICT[lang][key]) || key;
  }

  function say(msg, kind) {
    if (!status) return;
    status.textContent = msg;
    status.className = 'form__status' + (kind ? ' is-' + kind : '');
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var bad = false;
      ['#f-name', '#f-email', '#f-msg'].forEach(function (sel) {
        var el = $(sel);
        var ok = el.value.trim() !== '' &&
          (el.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim()));
        el.closest('.field').classList.toggle('is-bad', !ok);
        if (!ok) bad = true;
      });

      if (bad) { say(t('form.required'), 'bad'); return; }

      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      data.lang = lang;

      if (!FORM_ENDPOINT) {
        /* Aucun service branché : on ouvre le client mail de la personne.
           Rien n'est envoyé sans son action. */
        var body = Object.keys(data).map(function (k) { return k + ' : ' + data[k]; }).join('\n');
        say(t('form.mail'), 'ok');
        window.location.href = 'mailto:' + CONTACT_EMAIL +
          '?subject=' + encodeURIComponent('Demande de projet — ' + data.name) +
          '&body=' + encodeURIComponent(body);
        return;
      }

      say(t('form.sending'));
      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        say(t('form.ok'), 'ok');
      }).catch(function () {
        say(t('form.err'), 'bad');
      });
    });

    form.addEventListener('input', function (e) {
      var f = e.target.closest('.field');
      if (f) f.classList.remove('is-bad');
    });
  }

  /* ─── 7. Détails ────────────────────────────────────────── */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* Une seule question de la FAQ ouverte à la fois. */
  var qas = $$('.qa');
  qas.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      qas.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

})();
