(function () {
  var doc = document.documentElement;
  doc.classList.add('js');

  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var mobile = document.getElementById('mobile-nav');
  if (toggle && mobile) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.textContent = open ? 'Menu' : 'Close';
      mobile.classList.toggle('open', !open);
    });
  }

  // Reveal on scroll
  var targets = document.querySelectorAll('.fade-up, .reveal-line, [data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('is-in'); });
  }

  // Hero headline: stagger the lines in on load
  var lines = document.querySelectorAll('.hero h1 .line');
  lines.forEach(function (l, i) {
    l.classList.add('reveal-line');
    setTimeout(function () { l.classList.add('is-in'); }, 120 + i * 140);
  });

  // Footer year
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();

  // Inquiry form
  var form = document.getElementById('inquiry-form');
  if (form) {
    var status = form.querySelector('.form-status');
    var endpoint = form.getAttribute('data-endpoint');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      status.className = 'form-status';
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (form.querySelector('[name="company_url_hp"]').value) return; // bot trap

      var data = new FormData(form);
      var services = data.getAll('services').join(', ');
      data.delete('services');
      data.append('services', services);
      data.append('submitted_from', window.location.href);

      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Sending…';

      if (!endpoint) {
        status.textContent = 'The form is in preview mode and is not connected yet. Your answers were not sent.';
        status.classList.add('error');
        btn.disabled = false;
        btn.textContent = 'Send my inquiry';
        return;
      }

      fetch(endpoint, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) })
        .then(function () {
          window.location.href = form.getAttribute('data-thanks');
        })
        .catch(function () {
          status.textContent = 'Something went wrong on the way. Please try again, or reach out by email.';
          status.classList.add('error');
          btn.disabled = false;
          btn.textContent = 'Send my inquiry';
        });
    });
  }
})();

// Services switchboard
(function () {
  var root = document.querySelector('[data-switch]');
  if (!root) return;
  var tabs = root.querySelectorAll('.switch-tab');
  var items = root.querySelectorAll('.switch-list li');
  var panels = root.querySelectorAll('.switch-panel');
  function show(id) {
    panels.forEach(function (p) { p.classList.toggle('is-active', p.id === id); });
    root.querySelectorAll('.switch-item').forEach(function (b) {
      var on = b.getAttribute('data-target') === id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-expanded', String(on));
    });
  }
  function group(g) {
    tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.getAttribute('data-group') === g)); });
    var first = null;
    items.forEach(function (li) {
      var on = li.getAttribute('data-group') === g;
      li.classList.toggle('is-hidden', !on);
      if (on && !first) first = li.querySelector('.switch-item').getAttribute('data-target');
    });
    show(first);
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { group(t.getAttribute('data-group')); }); });
  root.querySelectorAll('.switch-item').forEach(function (b) {
    var go = function () { show(b.getAttribute('data-target')); };
    b.addEventListener('click', go);
    b.addEventListener('mouseenter', go);
    b.addEventListener('focus', go);
  });
  group('strategy');
})();

// Count-up numbers, rotating word, approach progress
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var onView = function (els, fn, opts) {
    if (!('IntersectionObserver' in window)) { els.forEach(fn); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } });
    }, opts || { threshold: 0.4 });
    els.forEach(function (el) { io.observe(el); });
  };

  if (!reduce) {
    onView(document.querySelectorAll('[data-count]'), function (el) {
      var to = parseInt(el.getAttribute('data-count'), 10), suf = el.getAttribute('data-suffix') || '';
      var t0 = null, dur = 1600;
      var step = function (t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(to * eased) + suf;
        if (p < 1) requestAnimationFrame(step);
      };
      el.textContent = '0' + suf;
      requestAnimationFrame(step);
    });
  }

  document.querySelectorAll('.rotator').forEach(function (r) {
    if (reduce) return;
    var words = r.getAttribute('data-words').split('|'), i = 0, span = r.querySelector('span');
    setInterval(function () {
      r.classList.add('out');
      setTimeout(function () {
        i = (i + 1) % words.length;
        span.textContent = words[i];
        r.classList.remove('out'); r.classList.add('in');
        requestAnimationFrame(function () { requestAnimationFrame(function () { r.classList.remove('in'); }); });
      }, 450);
    }, 2600);
  });

  var line = document.querySelector('.steps-line');
  if (line) {
    var steps = document.querySelectorAll('.steps .step');
    onView([line], function () {
      line.classList.add('is-in');
      steps.forEach(function (s, i) { setTimeout(function () { s.classList.add('is-lit'); }, reduce ? 0 : 250 + i * 500); });
    }, { threshold: 1 });
  }
})();

// "Where should I start?" quiz
(function () {
  var root = document.querySelector('[data-quiz]');
  var dataEl = document.getElementById('quiz-data');
  if (!root || !dataEl) return;
  var data = JSON.parse(dataEl.textContent);
  var qs = root.querySelectorAll('.quiz-q');
  var bars = root.querySelectorAll('.quiz-progress span');
  var result = root.querySelector('.quiz-result');
  var answers = {};
  function show(n) {
    qs.forEach(function (q) { q.classList.toggle('is-active', +q.getAttribute('data-q') === n); });
    bars.forEach(function (b, i) { b.classList.toggle('is-on', i < n); });
  }
  function finish() {
    var all = answers[1] === 'everything';
    var s = all ? null : data.services[answers[1]], p = data.packages[answers[2]], e = data.everything;
    root.querySelector('.qr-title').textContent = all ? e.name : s.name;
    root.querySelector('.qr-text').textContent = (all ? e.text : s.line) + ' ' + data.stage[answers[3]];
    root.querySelector('.qr-pkg').innerHTML = '';
    var strong = document.createElement('strong'); strong.textContent = all ? e.pkg + ' ' : 'Best way to start: ' + p.name + '. ';
    root.querySelector('.qr-pkg').appendChild(strong);
    root.querySelector('.qr-pkg').appendChild(document.createTextNode(all ? e.pkgText : p.text));
    root.querySelector('.qr-link').setAttribute('href', all ? data.packagesUrl : s.url);
    root.querySelector('.qr-link').firstChild.textContent = all ? 'See how the packages work ' : 'Learn about this service ';
    qs.forEach(function (q) { q.classList.remove('is-active'); });
    bars.forEach(function (b) { b.classList.add('is-on'); });
    result.hidden = false;
    result.focus && result.setAttribute('tabindex', '-1');
    result.focus();
  }
  qs.forEach(function (q) {
    var n = +q.getAttribute('data-q');
    q.querySelectorAll('button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        answers[n] = btn.getAttribute('data-v');
        if (n < qs.length) { show(n + 1); var next = root.querySelector('[data-q="' + (n + 1) + '"] button'); if (next) next.focus(); }
        else finish();
      });
    });
  });
  root.querySelector('.quiz-restart').addEventListener('click', function () {
    answers = {}; result.hidden = true; show(1); root.querySelector('[data-q="1"] button').focus();
  });
  show(1);
})();

// Sticky mobile "Book a call" bar
(function () {
  var bar = document.querySelector('.mobile-cta');
  if (!bar) return;
  var band = document.querySelector('.cta-band'), foot = document.querySelector('.site-footer');
  var hideZone = false;
  if ('IntersectionObserver' in window) {
    var seen = new Set();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      hideZone = seen.size > 0; update();
    });
    [band, foot].forEach(function (el) { if (el) io.observe(el); });
  }
  function update() {
    var on = window.scrollY > 520 && !hideZone;
    bar.classList.toggle('is-on', on);
    bar.setAttribute('aria-hidden', String(!on));
    bar.tabIndex = on ? 0 : -1;
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

// Email list signup
(function () {

  document.querySelectorAll('[data-signup]').forEach(function (form) {
    var status = form.querySelector('.signup-status');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var email = form.querySelector('[name="email"]');
      if (!email.value || !email.checkValidity()) { status.textContent = 'Please enter a valid email address.'; email.focus(); return; }
      if (form.querySelector('[name="company_url_hp"]').value) return;
      var btn = form.querySelector('button'); btn.disabled = true; btn.textContent = 'Sending…';
      var endpoint = form.getAttribute('data-endpoint');
      var done = function (preview) {
        form.classList.add('is-done');
        status.innerHTML = '';
        var t = document.createTextNode(preview ? 'Preview mode: the signup is not connected yet, so nothing was saved. ' : 'You’re in! ');
        var a = document.createElement('a'); a.href = form.querySelector('.signup-link').getAttribute('href'); a.textContent = 'Open your Business Health Check →';
        status.appendChild(t); status.appendChild(a);
        btn.textContent = 'Sent';
      };
      if (!endpoint) { done(true); return; }
      var data = new FormData(form);
      data.append('form_type', 'newsletter');
      data.append('source', form.getAttribute('data-source'));
      data.append('submitted_from', window.location.href);
      fetch(endpoint, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) })
        .then(function () { done(false); })
        .catch(function () { status.textContent = 'Something went wrong. Please try again.'; btn.disabled = false; btn.textContent = 'Send me the checklist'; });
    });
  });
})();

// Checklist score (Business + HoneyBook Health Checks)
(function () {
  var box = document.querySelector('[data-hc-score]');
  if (!box) return;
  var boxes = document.querySelectorAll('.hc-list input');
  var n = box.querySelector('.hc-count span'), msg = box.querySelector('.hc-msg');
  function update() {
    var c = 0; boxes.forEach(function (b) { if (b.checked) c++; });
    n.textContent = c;
    msg.textContent = c === 0 ? 'Check off what you already have.' : c < 8 ? 'Plenty of room to save time here.' : c < 15 ? 'Solid foundation. A few gaps to close.' : (box.getAttribute('data-done') || 'Your HoneyBook is in great shape.');
  }
  boxes.forEach(function (b) { b.addEventListener('change', update); });
})();

// Mobile steps carousel dots
(function () {
  var track = document.querySelector('.approach-light .steps');
  var dots = document.querySelectorAll('.steps-dots i');
  if (!track || !dots.length) return;
  track.addEventListener('scroll', function () {
    var steps = track.querySelectorAll('.step'); if (!steps.length) return;
    var w = steps[0].getBoundingClientRect().width + 14;
    var i = Math.min(dots.length - 1, Math.round(track.scrollLeft / w));
    dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
  }, { passive: true });
})();
