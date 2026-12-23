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

/* Language switcher: Arabic, Urdu, Malayalam, Kannada via automatic translation */
(function () {
  'use strict';
  var NAMES = { en: ['English', 'EN'], ar: ['العربية', 'AR'], ur: ['اردو', 'UR'], ml: ['മലയാളം', 'ML'], kn: ['ಕನ್ನಡ', 'KN'] };
  var FONTS = {
    ar: 'Noto+Naskh+Arabic:wght@400;600&family=Noto+Sans+Arabic:wght@400;600',
    ur: 'Noto+Naskh+Arabic:wght@400;500;600;700',
    ml: 'Noto+Sans+Malayalam:wght@400;600&family=Noto+Serif+Malayalam:wght@500;700',
    kn: 'Noto+Sans+Kannada:wght@400;600&family=Noto+Serif+Kannada:wght@500;700'
  };
  function cookieLang() {
    var m = document.cookie.match(/(?:^|;\s*)googtrans=\/[a-z-]+\/([a-z-]+)/i);
    return m && NAMES[m[1]] ? m[1] : 'en';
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
    h.setAttribute('dir', 'ltr');
    if (lang === 'ar' || lang === 'ur') {
      /* flip to right-to-left only once translated text is really on the page (Google's <font> wrappers), never on English */
      var mo, flip = function () { if (/\btranslated-rtl\b/.test(h.className) && document.querySelector('main font')) { h.setAttribute('dir', 'rtl'); mo.disconnect(); } };
      mo = new MutationObserver(flip);
      mo.observe(h, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true }); flip();
    }
    var f = document.createElement('link');
    f.rel = 'stylesheet';
    f.href = 'https://fonts.googleapis.com/css2?family=' + FONTS[lang] + '&display=swap';
    document.head.appendChild(f);
  }
  document.querySelectorAll('.brand,.fbrand,.mgd,.h1a,[lang="ar"],.ar,.bism,a[href*="instagram.com"]:not(.btn),a[href^="tel:"],a[href^="mailto:"],a[href*="wa.me"] .num,.util a[href*="wa.me"]').forEach(function (e) { e.classList.add('notranslate'); e.setAttribute('translate', 'no'); });
  /* Instagram buttons translate, the @handle inside them does not */
  document.querySelectorAll('a.btn[href*="instagram.com"]').forEach(function (a) { a.innerHTML = a.innerHTML.replace(/(>|^)([^<>@]*?)\s*(@[\w.]+)/, '$1$2<span class="notranslate igh" translate="no">$3</span>'); });
  /* Phone numbers stay Latin and untranslated, but the words around them (e.g. 'Call') translate */
  document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
    var t = a.textContent.trim();
    if (!/^\+?[0-9][0-9\s-]*$/.test(t) && a.children.length === 0) {
      a.classList.remove('notranslate'); a.removeAttribute('translate');
      a.innerHTML = a.innerHTML.replace(/(\+?\d[\d\s-]{8,}\d)/, '<span class="notranslate" translate="no">$1</span>');
    }
  });
  var fb = document.querySelector('.fbot > span');
  if (fb) fb.innerHTML = fb.innerHTML.replace("Mahirul Qur'an International Academy", '<span class="notranslate" translate="no">Mahirul Qur\'an International Academy</span>');
  /* Bare numbers (01, 02...) are mistranslated by Google (months, other scripts): lock them */
  document.querySelectorAll('main td,main th,main li,main p,main em,main b,main span,main strong,main small,main i,.site-f span,.site-f small').forEach(function (e) { if (!e.children.length && /^\s*[0-9][0-9\s.,:%+\-\u2013\/]*\s*$/.test(e.textContent)) { e.classList.add('notranslate'); e.setAttribute('translate', 'no'); } });

  var current = cookieLang();
  if (current !== 'en') {
    /* Stacked-table labels drawn by CSS cannot be translated: put them in the page as real text */
    document.querySelectorAll('td[data-label]').forEach(function (td) {
      var value = document.createElement('div'); value.className = 'tv';
      while (td.firstChild) value.appendChild(td.firstChild);
      var label = document.createElement('span'); label.className = 'tl'; label.textContent = td.getAttribute('data-label');
      td.appendChild(label); td.appendChild(value);
    });
    document.documentElement.classList.add('has-tl');
    /* Phone numbers written inside sentences must not be reordered in right-to-left text */
    var pw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), found = [];
    while (pw.nextNode()) { var pn = pw.currentNode; if (/\+91[\s\d]{10,}\d/.test(pn.nodeValue) && !pn.parentNode.closest('.notranslate,script,style')) found.push(pn); }
    found.forEach(function (n) {
      var frag = document.createDocumentFragment();
      n.nodeValue.split(/(\+91[\s\d]{10,}\d)/).forEach(function (part, i) {
        if (i % 2 === 0) { frag.appendChild(document.createTextNode(part)); return; }
        var num = document.createElement('mq-n'); num.className = 'notranslate'; num.setAttribute('translate', 'no'); num.setAttribute('dir', 'ltr'); num.textContent = part; frag.appendChild(num);
      });
      n.parentNode.replaceChild(frag, n);
    });
  }
  /* Terms Google gets wrong in Arabic-script languages ('Dawra' came out as 'dua'): supply the correct word */
  var TERMS = { ar: { Dawra: 'الدورة' }, ur: { Dawra: 'دورہ' } }[current];
  /* 'huffaz' is mistranslated in every language: give the translator plain English */
  if (current !== 'en') {
    var hw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (hw.nextNode()) { var hn = hw.currentNode; if (/\bhuffaz\b/i.test(hn.nodeValue)) hn.nodeValue = hn.nodeValue.replace(/\bhuffaz\b/gi, "students who have memorised the Qur'an"); }
  }
  /* Inside sentences Google leaves 'Hifz' in Latin letters: give it plain English to translate */
  if (current === 'ar' || current === 'ur') {
    var fw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (fw.nextNode()) { var fn = fw.currentNode; if (fn.nodeValue.trim() !== 'Hifz' && /\bHifz\b/.test(fn.nodeValue) && !fn.parentNode.closest('.notranslate,script,style')) fn.nodeValue = fn.nodeValue.replace(/\bHifz\b/g, "Qur'an memorisation"); }
  }
  /* Short labels Google words badly */
  var WORDS = { ar: { Marks: 'الدرجات', Hifz: 'الحفظ', About: 'من نحن', Events: 'الفعاليات' }, ur: { Marks: 'نمبر', Hifz: 'حفظ', About: 'ہمارے بارے میں', Events: 'تقریبات', 'Apply now': 'ابھی درخواست دیں', Contact: 'رابطہ' } }[current];
  if (TERMS) {
    var walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = [];
    while (walk.nextNode()) { var n = walk.currentNode; var key = n.nodeValue.trim(); if (WORDS.hasOwnProperty(key) && !n.parentNode.closest('.notranslate')) { n.nodeValue = n.nodeValue.replace(key, WORDS[key]); n.parentNode.classList.add('notranslate', 'term'); n.parentNode.setAttribute('translate', 'no'); } if (/\bDawra\b/.test(n.nodeValue) && !n.parentNode.closest('.notranslate,script,style')) nodes.push(n); }
    /* arrows point the reading direction */
    var aw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (aw.nextNode()) { var an = aw.currentNode; if (/[\u2190\u2192]/.test(an.nodeValue)) an.nodeValue = an.nodeValue.replace(/[\u2190\u2192]/g, function (ch) { return ch === '\u2192' ? '\u2190' : '\u2192'; }); }
    nodes.forEach(function (n) {
      var frag = document.createDocumentFragment();
      n.nodeValue.split(/\b(Dawra)\b/).forEach(function (part) {
        if (!TERMS[part]) { frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement('mq-t'); s.className = 'notranslate'; s.setAttribute('translate', 'no'); s.textContent = TERMS[part]; frag.appendChild(s);
      });
      n.parentNode.replaceChild(frag, n);
    });
  }
  var boxes = document.querySelectorAll('.langx');
  function closeAll(except) {
    boxes.forEach(function (b) {
      if (b === except) return;
      b.classList.remove('open');
      b.querySelector('.langbtn').setAttribute('aria-expanded', 'false');
      b.querySelector('.langmenu').hidden = true;
    });
  }
  boxes.forEach(function (box) {
    var btn = box.querySelector('.langbtn'), menu = box.querySelector('.langmenu');
    box.querySelector('[data-cur]').textContent = NAMES[current][0];
    box.querySelector('[data-code]').textContent = NAMES[current][1];
    menu.querySelectorAll('button[data-l]').forEach(function (it) {
      var on = it.getAttribute('data-l') === current;
      it.setAttribute('aria-checked', on ? 'true' : 'false');
      it.classList.toggle('on', on);
      it.addEventListener('click', function () {
        var v = it.getAttribute('data-l');
        if (v === current) { closeAll(); return; }
        setCookie(v === 'en' ? '' : v);
        location.reload();
      });
    });
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !box.classList.contains('open');
      closeAll(box);
      box.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.hidden = !open;
      if (open) {
        var r = btn.getBoundingClientRect();
        box.style.setProperty('--lt', (r.bottom + 8) + 'px');
        var first = menu.querySelector('.on') || menu.querySelector('button');
        if (first) first.focus();
      }
    });
    menu.addEventListener('keydown', function (e) {
      var items = [].slice.call(menu.querySelectorAll('button')), i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.langx')) closeAll(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var o = document.querySelector('.langx.open .langbtn'); closeAll(); if (o) o.focus(); } });

  apply(current);
  if (current !== 'en') {
    var box = document.createElement('div');
    box.id = 'google_translate_element';
    document.body.appendChild(box);
    window.googleTranslateElementInit = function () {
      new google.translate.TranslateElement({ pageLanguage: 'en', includedLanguages: 'ar,ur,ml,kn', autoDisplay: false }, 'google_translate_element');
    };
    var tries = 0;
    function startGoogle() { if (startGoogle.d) return; startGoogle.d = 1; load(); }
    /* our own translations first, then the automatic translator handles whatever is left */
    var ts = document.createElement('script'); ts.src = 'assets/js/i18n.' + (document.cookie.match(/googtrans=\/[a-z-]+\/(ar|ur|ml|kn)/) || [0, 'ar'])[1] + '.js?v=' + (document.querySelector('meta[name="build"]') || {}).content; ts.onload = ts.onerror = startGoogle; document.head.appendChild(ts);
    setTimeout(startGoogle, 2500);
    function load() {
      var s = document.createElement('script');
      s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit' + (tries ? '&r=' + tries : '');
      s.async = true;
      s.onerror = function () { if (tries++ < 3) setTimeout(load, 1500 * tries); };
      document.head.appendChild(s);
      setTimeout(function () { if (!window.google || !google.translate) { if (tries++ < 3) load(); } }, 6000);
    }
  }
})();

/* Polish: scroll progress, header shadow, back-to-top, upcoming dates */
(function () {
  'use strict';
  var bar = document.createElement('div'); bar.id = 'progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  var top = document.createElement('button'); top.className = 'totop notranslate'; top.type = 'button'; top.setAttribute('aria-label', 'Back to top');
  top.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  document.body.appendChild(top);
  var tick = false;
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop, h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? Math.min(100, y / h * 100) : 0) + '%';
    document.body.classList.toggle('scrolled', y > 8);
    top.classList.toggle('show', y > 700);
    tick = false;
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  var up = document.getElementById('upcoming');
  if (up) {
    var ev = []; try { ev = JSON.parse(up.getAttribute('data-events')); } catch (e) {}
    var shown = '';
    // Wording and month names in the visitor's language
    var lm = document.cookie.match(/(?:^|;\s*)googtrans=\/[a-z-]+\/([a-z-]+)/i), lc = lm && /^(ar|ur|ml|kn)$/.test(lm[1]) ? lm[1] : 'en';
    var W = { en: ['Today', 'Happening now', 'ends today'], ar: ['اليوم', 'جارٍ الآن', 'ينتهي اليوم'], ur: ['آج', 'ابھی جاری ہے', 'آج آخری دن'], ml: ['ഇന്ന്', 'ഇപ്പോൾ നടക്കുന്നു', 'ഇന്ന് അവസാനിക്കും'], kn: ['ಇಂದು', 'ಈಗ ನಡೆಯುತ್ತಿದೆ', 'ಇಂದು ಮುಕ್ತಾಯ'] }[lc];
    var loc = (lc === 'en' ? 'en-GB' : lc === 'ar' ? 'ar-EG' : lc + '-IN') + '-u-nu-latn';
    var F = function (o) { return new Intl.DateTimeFormat(loc, o); };
    var full = F({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), dmy = F({ day: 'numeric', month: 'short', year: 'numeric' }), dm = F({ day: 'numeric', month: 'short' }), mon = F({ month: 'short' });
    var rel = new Intl.RelativeTimeFormat(loc, { numeric: 'auto' });
    var NT = ' notranslate" translate="no" data-i18n-done="1';
    var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
    // Today's date in Bengaluru, wherever the visitor is
    var todayIST = function () { var t = new Date(Date.now() + 19800000); return t.getUTCFullYear() + '-' + (t.getUTCMonth() + 1) + '-' + t.getUTCDate(); };
    var line = document.createElement('p');
    line.className = 'upc-today notranslate'; line.setAttribute('translate', 'no'); line.setAttribute('data-i18n-done', '1');
    up.parentNode.insertBefore(line, up);
    var draw = function () {
    var day = todayIST(); if (day === shown) return; shown = day;
    var now = P(day);
    function P(s) { var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
    var list = ev.filter(function (e) { return P(e[1]) >= now; }).slice(0, 3);
    var sec = up.closest('section'); if (sec) sec.hidden = !list.length;
    line.innerHTML = '<b>' + W[0] + '</b> <bdi>' + full.format(now) + '</bdi>';
    up.innerHTML = list.map(function (e) {
      var a = P(e[0]), b = P(e[1]), on = a <= now, box = on ? now : a;
      var range = e[0] === e[1] ? dmy.format(a) : dm.format(a) + ' – ' + dmy.format(b);
      var when = on ? W[1] + (+b === +now && +a !== +now ? ' · ' + W[2] : '') : cap(rel.format(Math.round((a - now) / 864e5), 'day'));
      return '<div class="it' + (on ? ' on' : '') + '"><div class="d' + NT + '"><b>' + box.getDate() + '</b><span>' + (on ? W[0] : mon.format(a)) + '</span></div><div class="t"><em class="when' + NT + '">' + when + '</em><strong>' + e[2] + '</strong><small class="' + NT + '"><bdi>' + range + '</bdi></small></div></div>';
    }).join('');
    };
    draw();
    // A page left open keeps itself current
    setInterval(draw, 60000); document.addEventListener('visibilitychange', draw);
  }
})();

/* Keep the desktop header fitting in every language: translated menu labels vary a lot in width */
(function () {
  'use strict';
  var head = document.querySelector('header.site-h'), bar = head && head.querySelector('.hbar'), nav = document.getElementById('nav');
  if (!bar || !nav) return;
  var STEPS = ['fit1', 'fit2', 'fit3', 'fit4'], queued = false;
  function collides() {
    var boxes = [].slice.call(bar.querySelectorAll(':scope > .brand, :scope > .nav > li, :scope > .lx-head, :scope > .hig')).map(function (e) { return e.getBoundingClientRect(); }).filter(function (r) { return r.width; });
    var edge = bar.getBoundingClientRect();
    return boxes.some(function (a, i) {
      if (a.left < edge.left - 1 || a.right > edge.right + 1) return true;
      return boxes.some(function (b, j) { return j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1; });
    });
  }
  function fit() {
    queued = false;
    STEPS.forEach(function (s) { head.classList.remove(s); });
    if (window.innerWidth <= 1180) return;
    for (var i = 0; i < STEPS.length && collides(); i++) head.classList.add(STEPS[i]);
  }
  function queue() { if (!queued) { queued = true; setTimeout(fit, 60); } }
  window.addEventListener('resize', queue);
  window.addEventListener('load', queue);
  if (document.fonts) { document.fonts.ready.then(queue); if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', queue); }
  new MutationObserver(queue).observe(bar, { childList: true, subtree: true, characterData: true });
  new MutationObserver(queue).observe(document.documentElement, { attributes: true, attributeFilter: ['dir', 'class'] });
  fit();
})();

/* Reveal blocks as they scroll into view. Anything already on screen is left alone, and without JavaScript all is visible. */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window) || !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var GROUPS = '.grid3,.why4,.links3,.cells,.process,.themes3,.ev3,.igfeed,.trust,.keyfacts,.pathv,.numlist,.checks,.ticks,.af-facts .wrap,.fgrid,.feature,.split';
  var found = [];
  function collect(parent) {
    [].forEach.call(parent.children, function (el) {
      if (/^(SCRIPT|STYLE|BR)$/.test(el.tagName)) return;
      if (el.matches('.wrap,.layout,.content') || (el.matches('section') && el.querySelector(':scope > .wrap'))) { collect(el); return; }
      if (el.matches('.toc')) return;
      if (el.matches(GROUPS) && el.children.length > 1) { [].forEach.call(el.children, function (c, i) { found.push([c, Math.min(i, 3) * 0.04]); }); return; }
      if (el.matches('section.block')) { collect(el); return; }
      found.push([el, 0]);
    });
  }
  [].forEach.call(document.querySelectorAll('main, footer.site-f'), collect);
  function show(el) {
      io.unobserve(el);
      el.classList.add('rv-in');
      el.addEventListener('animationend', function done(e) {
        if (e.target !== el) return;
        el.removeEventListener('animationend', done);
        el.classList.remove('rv', 'rv-in'); el.style.removeProperty('--rvd');
      });
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) show(en.target); });
  }, { rootMargin: '0px 0px 60px 0px' });
  /* Safety net: a fast fling or a jump link can skip past a block before the observer sees it */
  var wait = 0;
  window.addEventListener('scroll', function () {
    if (wait) return;
    wait = setTimeout(function () {
      wait = 0;
      [].forEach.call(document.querySelectorAll('.rv:not(.rv-in)'), function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom <= 0) { io.unobserve(el); el.classList.remove('rv'); }
        else if (r.top < window.innerHeight) show(el);
      });
    }, 60);
  }, { passive: true });
  var fold = window.innerHeight;
  found.filter(function (f) { return f[0].getBoundingClientRect().top > fold; }).forEach(function (f) {
    f[0].classList.add('rv'); if (f[1]) f[0].style.setProperty('--rvd', f[1] + 's'); io.observe(f[0]);
  });
})();

/* Premium motion: intro, counters, parallax, campus-visit dialog */
(function () {
  'use strict';
  var d = document, de = d.documentElement;
  var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cinematic intro: removes itself, can be skipped
  var o = d.querySelector('.intro-o');
  if (o) {
    var gone = function () { de.classList.remove('intro'); if (o.parentNode) o.parentNode.removeChild(o); };
    if (!de.classList.contains('intro')) gone();
    else {
      o.addEventListener('animationend', function (e) { if (e.animationName === 'introOut') gone(); });
      o.addEventListener('click', gone);
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape') gone(); });
      setTimeout(gone, 4500);
    }
  }

  // Hero video: skip on phones and data-saver
  var hv = d.querySelector('.hero-vid');
  if (hv && (rm || window.innerWidth < 700 || (navigator.connection && navigator.connection.saveData))) hv.parentNode.removeChild(hv);

  // Counters
  var cs = [].slice.call(d.querySelectorAll('[data-count]'));
  if (cs.length && !rm && 'IntersectionObserver' in window) {
    cs.forEach(function (c) { c.textContent = c.getAttribute('data-from') || '0'; });
    var run = function (c) {
      c._r = 1;
      var to = +c.getAttribute('data-count'), from = +(c.getAttribute('data-from') || 0), t0 = null;
      (function step(t) {
        if (t0 === null) t0 = t;
        var p = Math.min((t - t0) / 1300, 1); p = 1 - Math.pow(1 - p, 3);
        c.textContent = Math.round(from + (to - from) * p);
        if (p < 1) requestAnimationFrame(step);
      })(performance.now());
    };
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { cio.unobserve(e.target); run(e.target); } });
    }, { threshold: 0.4 });
    cs.forEach(function (c) { cio.observe(c); });
    setTimeout(function () { cs.forEach(function (c) { if (!c._r) c.textContent = c.getAttribute('data-count'); }); }, 20000);
  }

  // Gentle hero parallax (uses the independent "translate" property)
  var hero = d.querySelector('.lp-hero,.af-hero');
  if (hero && !rm) {
    var a = hero.querySelector('.arch,.af-logo'), fx = hero.querySelector('.fx'), busy = false;
    var upd = function () {
      busy = false;
      var y = window.pageYOffset || 0;
      var off = y > (hero._h || (hero._h = hero.offsetHeight)); if (off !== hero._o) { hero._o = off; hero.classList.toggle('hero-off', off); if (fx) fx.classList.toggle('paused', off); }
      if (y > 1000) return;
      if (a) a.style.translate = '0 ' + (y * 0.07).toFixed(1) + 'px';
      if (fx) fx.style.translate = '0 ' + (y * 0.2).toFixed(1) + 'px';
    };
    window.addEventListener('resize', function () { hero._h = 0; });
    window.addEventListener('scroll', function () { if (!busy) { busy = true; requestAnimationFrame(upd); } }, { passive: true });
  }

  // Book a campus visit
  var dlg = d.getElementById('visit-dlg');
  var fab = d.querySelector('.visit-fab');
  if (dlg && typeof dlg.showModal === 'function') {
    var f = dlg.querySelector('form'), m = f.querySelector('.form-msg');
    d.querySelectorAll('[data-visit]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var di = dlg.querySelector('[data-min-today]');
        if (di) { var t = new Date(); di.min = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
        dlg.showModal();
      });
    });
    dlg.querySelector('.vd-x').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    f.addEventListener('submit', function () {
      setTimeout(function () {
        if (m && m.classList.contains('show')) setTimeout(function () { dlg.close(); m.classList.remove('show'); }, 2400);
      }, 200);
    });
  } else if (fab) fab.parentNode.removeChild(fab);
})();

/* Story: clickable stages with a calm auto-advance while in view */
(function () {
  'use strict';
  var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].forEach.call(document.querySelectorAll('[data-story]'), function (s) {
    var ss = s.querySelectorAll('.ss'), sg = s.querySelectorAll('.sg'), n = ss.length, cur = -1, idle = 0, seen = false;
    function set(i) {
      cur = i;
      for (var k = 0; k < n; k++) { ss[k].classList.toggle('act', k === i); sg[k].classList.toggle('act', k === i); }
      s.style.setProperty('--p', ((i + 1) / n).toFixed(3));
    }
    s.classList.add('tabs');
    [].forEach.call(ss, function (el, i) {
      el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button');
      var pick = function () { idle = Date.now(); set(i); };
      el.addEventListener('click', pick); el.addEventListener('mouseenter', pick); el.addEventListener('focus', pick);
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
    set(0);
    if (!rm && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, { threshold: 0.35 }).observe(s);
      setInterval(function () { if (seen && Date.now() - idle > 7000) set((cur + 1) % n); }, 3600);
    }
  });
})();

/* Hijri and Gregorian date in the top bar (Umm al-Qura calendar, as used in Makkah) */
(function () {
  'use strict';
  var wrap = document.querySelector('.util .wrap'), r = wrap && wrap.querySelector('.r');
  if (!r || !window.Intl || !Intl.DateTimeFormat) return;
  var m = document.cookie.match(/(?:^|;\s*)googtrans=\/[a-z-]+\/([a-z-]+)/i), lang = m ? m[1] : 'en';
  var loc = { en: 'en-GB', ar: 'ar', ur: 'ur', ml: 'ml', kn: 'kn' }[lang] || 'en-GB';
  function fmt(l, o) { try { return new Intl.DateTimeFormat(l, o).format(new Date()); } catch (e) { return ''; } }
  var g = fmt(loc + '-u-nu-latn', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) || fmt('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  var h = fmt(loc + '-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
  if (!h || /^\d/.test(h) === false && h === g) return;
  var s = document.createElement('span');
  s.className = 'dt notranslate'; s.setAttribute('translate', 'no');
  s.title = 'Umm al-Qura calendar. The Hijri date can differ by a day from local moon sighting.';
  var a = document.createElement('bdi'); a.textContent = g;
  var b = document.createElement('bdi'); b.textContent = h;
  s.appendChild(a); s.appendChild(document.createTextNode(' \u00b7 ')); s.appendChild(b);
  wrap.insertBefore(s, r);
  /* never squeeze the top-bar message: hide the date when there is no room for it */
  var l = wrap.querySelector('.l');
  function fit() { s.classList.remove('x'); if (l && s.offsetWidth && l.scrollWidth > l.clientWidth + 1) s.classList.add('x'); }
  fit(); window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  setTimeout(fit, 1500); document.addEventListener('i18n-ready', fit);
})();

/* Instagram is heavy, so its pages load only when a visitor asks for them */
(function () {
  'use strict';
  var b = document.querySelector('[data-igload]'), f = document.querySelector('.igfeed[data-ig]');
  if (!b || !f) return;
  b.addEventListener('click', function () {
    f.getAttribute('data-ig').split('|').forEach(function (u, i) {
      var box = document.createElement('div'), fr = document.createElement('iframe');
      box.className = 'igbox'; fr.src = u; fr.title = i ? 'Featured Instagram reel' : 'Instagram profile';
      fr.setAttribute('scrolling', 'no'); fr.referrerPolicy = 'strict-origin-when-cross-origin';
      box.appendChild(fr); f.appendChild(box);
    });
    f.hidden = false; b.remove();
  });
})();

/* Browsers may hold a saved copy of a page for some minutes. If a newer one is published, fetch it and show it once. */
(function () {
  'use strict';
  var m = document.querySelector('meta[name="build"]'); if (!m || !window.fetch || !/^http/.test(location.protocol)) return;
  var mine = m.content, busy = false;
  function check() {
    if (busy || document.hidden) return; busy = true;
    fetch('version.txt?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (v) {
      v = v.trim(); busy = false;
      if (!/^[a-f0-9]+-[a-f0-9]+$/.test(v) || v === mine) return;
      if (sessionStorage.getItem('mqv') === v + location.pathname) return;
      return fetch(location.href.split('#')[0], { cache: 'reload' }).then(function (r) { return r.text(); }).then(function (h) {
        if (h.indexOf(v) < 0) return;
        // never interrupt someone who is filling in a form
        var typing = [].some.call(document.querySelectorAll('input:not([type=hidden]),textarea'), function (i) { return i.value && i.value !== i.defaultValue; });
        if (typing || document.querySelector('dialog[open]')) return;
        sessionStorage.setItem('mqv', v + location.pathname); location.reload();
      });
    }).catch(function () { busy = false; });
  }
  check(); document.addEventListener('visibilitychange', check);
})();
