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
