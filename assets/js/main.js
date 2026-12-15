// DIMC Technologies Africa — shared behaviour
(function () {
  // Light/dark theme toggle (initial theme is set by an inline script in <head>)
  var tbtn = document.getElementById('theme-toggle');
  if (tbtn) {
    tbtn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('dimc-theme', next); } catch (e) {}
    });
  }
  // Follow system theme changes until the visitor makes an explicit choice
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var sysChange = function (e) {
      var chosen = null;
      try { chosen = localStorage.getItem('dimc-theme'); } catch (err) {}
      if (!chosen) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
    };
    if (mq.addEventListener) mq.addEventListener('change', sysChange);
    else if (mq.addListener) mq.addListener(sysChange);
  }

  // Reveal on scroll
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
    });
  }, { rootMargin: '-40px 0px' });
  document.querySelectorAll('.rv').forEach(function (el) { obs.observe(el); });

  // Header inverts to light mode once the page is scrolled
  var hdr = document.querySelector('header');
  if (hdr) {
    var onScroll = function () { hdr.classList.toggle('scrolled', window.scrollY > 40); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Mobile navigation
  var burger = document.querySelector('.burger');
  var mnav = document.querySelector('.mnav');
  if (burger && mnav) {
    burger.addEventListener('click', function () {
      var open = mnav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // FAQ accordion
  document.querySelectorAll('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      q.closest('.faq-item').classList.toggle('open');
    });
  });

  // Case Studies hub tabs
  document.querySelectorAll('.hub-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.hub-tab').forEach(function (t) { t.classList.remove('active'); });
      document.querySelectorAll('.hub-panel').forEach(function (p) { p.classList.remove('active'); });
      tab.classList.add('active');
      var panel = document.getElementById(tab.getAttribute('data-panel'));
      if (panel) panel.classList.add('active');
    });
  });

  // Contact form — opens the visitor's email client with the enquiry pre-filled
  var form = document.getElementById('enquiry-form');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = form.querySelector('[name=name]').value.trim();
      var org = form.querySelector('[name=organisation]').value.trim();
      var email = form.querySelector('[name=email]').value.trim();
      var interest = form.querySelector('[name=interest]').value;
      var message = form.querySelector('[name=message]').value.trim();
      var subject = 'DIMC enquiry — ' + (interest || 'General');
      var body =
        'Name: ' + name + '\n' +
        'Organisation: ' + org + '\n' +
        'Email: ' + email + '\n' +
        'Interested in: ' + interest + '\n\n' +
        message;
      window.location.href = 'mailto:hello@dimc.africa?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      var done = document.getElementById('form-sent');
      if (done) done.style.display = 'block';
    });
  }
})();
