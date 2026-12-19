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
