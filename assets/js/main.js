(function () {
  'use strict';
  var WA_NUMBER = '917902861237'; // change here if the WhatsApp number changes

  // Mobile navigation
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
    });
  }

  // "On this page" highlighting
  var links = document.querySelectorAll('.toc a[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (l) { l.classList.remove('on'); });
          map[en.target.id].classList.add('on');
        }
      });
    }, { rootMargin: '-90px 0px -65% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  // Forms: validate, then hand the enquiry to WhatsApp (no server needed)
  document.querySelectorAll('form[data-whatsapp]').forEach(function (form) {
    var msg = form.querySelector('.form-msg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var trap = form.querySelector('.hp input');
      if (trap && trap.value) return;
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var lines = [form.getAttribute('data-whatsapp')];
      new FormData(form).forEach(function (v, k) {
        if (k === 'website' || !String(v).trim()) return;
        var f = form.querySelector('[name="' + k + '"]');
        var l = f && f.id && form.querySelector('label[for="' + f.id + '"]');
        lines.push((l ? l.textContent.replace('*', '').trim() : k) + ': ' + String(v).trim());
      });
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
      if (msg) { msg.textContent = 'WhatsApp has opened with your details. Please press Send to reach our team.'; msg.classList.add('show'); }
      form.reset();
    });
  });

  document.querySelectorAll('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
})();

/* Language switcher: Arabic, Malayalam, Kannada via automatic translation */
(function () {
  'use strict';
  var sel = document.getElementById('langSel');
  var LANGS = { en: 1, ar: 1, ml: 1, kn: 1 };
  var FONTS = {
    ar: 'Noto+Naskh+Arabic:wght@400;600&family=Noto+Sans+Arabic:wght@400;600',
    ml: 'Noto+Sans+Malayalam:wght@400;600&family=Noto+Serif+Malayalam:wght@500;700',
    kn: 'Noto+Sans+Kannada:wght@400;600&family=Noto+Serif+Kannada:wght@500;700'
  };
  function cookieLang() {
    var m = document.cookie.match(/(?:^|;\s*)googtrans=\/[a-z-]+\/([a-z-]+)/i);
    return m && LANGS[m[1]] ? m[1] : 'en';
  }
  function setCookie(v) {
    var host = location.hostname, exp = v ? '' : ';expires=Thu, 01 Jan 1970 00:00:00 GMT';
    var val = v ? '/en/' + v : '';
    document.cookie = 'googtrans=' + val + ';path=/' + exp;
    if (host.indexOf('.') > -1) document.cookie = 'googtrans=' + val + ';path=/;domain=' + host + exp;
  }
  function apply(lang) {
    var h = document.documentElement;
    h.className = h.className.replace(/\blang-\w+\b/g, '').trim();
    if (lang === 'en') { h.setAttribute('dir', 'ltr'); return; }
    h.classList.add('lang-' + lang);
    h.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    var f = document.createElement('link');
    f.rel = 'stylesheet';
    f.href = 'https://fonts.googleapis.com/css2?family=' + FONTS[lang] + '&display=swap';
    document.head.appendChild(f);
  }
  // Keep names, numbers and Arabic text exactly as written
  document.querySelectorAll('.brand,.mgd,[lang="ar"],.ar,.bism').forEach(function (e) { e.classList.add('notranslate'); e.setAttribute('translate', 'no'); });

  var current = cookieLang();
  if (sel) {
    sel.value = current;
    sel.addEventListener('change', function () {
      var v = sel.value;
      setCookie(v === 'en' ? '' : v);
      location.reload();
    });
  }
  apply(current);
  if (current !== 'en') {
    var box = document.createElement('div');
    box.id = 'google_translate_element';
    document.body.appendChild(box);
    window.googleTranslateElementInit = function () {
      new google.translate.TranslateElement({ pageLanguage: 'en', includedLanguages: 'ar,ml,kn', autoDisplay: false }, 'google_translate_element');
    };
    var s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    s.async = true;
    document.head.appendChild(s);
  }
})();
