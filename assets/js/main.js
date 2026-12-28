// DIMC Technologies Africa — shared behaviour
(function () {
  // Light/dark theme toggle (initial theme is set by an inline script in <head>;
  // light is the default — dark mode is opt-in via the toggle)
  var tbtn = document.getElementById('theme-toggle');
  if (tbtn) {
    tbtn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('dimc-theme', next); } catch (e) {}
    });
  }

  // Respect reduced-motion: pause autoplay videos
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    document.querySelectorAll('video.hero-bg, video.industry-video').forEach(function (v) { v.pause(); });
  }

  // Safari playback fallback: ensure muted property and play() on canplay,
  // since Safari blocks programmatic play() without a user gesture.
  document.querySelectorAll('video.hero-bg').forEach(function (v) {
    v.muted = true;
    var attemptHeroPlay = function () {
      if (reduceMotion) return;
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* autoplay attribute covers Safari */ });
    };
    if (v.readyState >= 2) attemptHeroPlay();
    else v.addEventListener('canplay', attemptHeroPlay, { once: true });
  });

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

  // Lazy-load industry videos: load and play when near viewport, pause when out of view.
  // Posters keep cards visually complete until the clip loads.
  // Safari requires the muted property (not just attribute) and reliable play()
  // timing, so we wait for canplay and also rely on the autoplay attribute.
  var industryVideos = document.querySelectorAll('video.industry-video[data-src]');
  if (!reduceMotion && industryVideos.length && 'IntersectionObserver' in window) {
    var attemptPlay = function (v) {
      v.muted = true;
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* autoplay attribute covers Safari */ });
    };
    var videoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (entry.isIntersecting) {
          if (!v.src && v.dataset.src) {
            v.src = v.dataset.src;
            v.muted = true;
            v.load();
          }
          if (v.readyState >= 2) attemptPlay(v);
          else v.addEventListener('canplay', function () { attemptPlay(v); }, { once: true });
        } else {
          v.pause();
        }
      });
    }, { rootMargin: '200px' });
    industryVideos.forEach(function (v) { videoObserver.observe(v); });
  }

  // Contact form — opens the visitor's email client with the enquiry pre-filled
  var form = document.getElementById('enquiry-form');
  if (form) {
    // Pre-fill interest from ?service= URL parameter
    var SERVICE_MAP = {
      'ai-readiness': 'AI Readiness & Opportunity Assessment',
      'ai-strategy': 'AI Strategy & Transformation Roadmap',
      'process-audit': 'Business Process & Operations Audit',
      'ai-governance': 'AI Governance, Risk & Policy Advisory',
      'fractional-advisory': 'Fractional AI & Digital Transformation Advisory',
      'financial-reconciliation': 'Financial Reconciliation & Control System',
      'whatsapp-employee': 'WhatsApp Employee Communications & Self-Service System',
      'whatsapp-customer': 'WhatsApp Customer Engagement System',
      'sales-intelligence': 'Business Performance & Sales Intelligence System',
      'workflow-automation': 'Workflow Automation & Business Process Management System',
      'ai-business-agents': 'AI Business Agents',
      'ai-business-os': 'AI Business Operating System',
      'training-executives': 'AI for Business Leaders & Executives',
      'training-workplace': 'AI Productivity & Workplace Skills',
      'training-enterprise': 'Enterprise AI Capability & Systems Adoption Programme'
    };
    try {
      var params = new URLSearchParams(window.location.search);
      var svc = params.get('service');
      if (svc && SERVICE_MAP[svc]) {
        var interestSel = form.querySelector('[name=interest]');
        if (interestSel) {
          for (var i = 0; i < interestSel.options.length; i++) {
            if (interestSel.options[i].text === SERVICE_MAP[svc]) {
              interestSel.selectedIndex = i;
              break;
            }
          }
        }
      }
    } catch (e) {}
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
  // Logo marquees — pixel-exact continuous loop.
  // A CSS keyframe percentage can land on a fractional pixel (logo widths don't
  // divide evenly), which shows as a small jump every time the loop wraps.
  // Driving the offset in JS and rounding the loop distance to a whole pixel
  // makes the wrap invisible. One shared px/s speed keeps every marquee
  // (Our Partners, Trusted by) moving at exactly the same rate.
  var tracks = document.querySelectorAll('.marquee-track');
  if (tracks.length && !reduceMotion) {
    var SPEED = 160; // px per second — same for all marquees
    tracks.forEach(function (track) {
      var marquee = track.closest('.marquee');
      var half = 0, x = 0, paused = false, last = null;
      var measure = function () {
        var group = track.querySelector('.marquee-group');
        if (group) half = Math.round(group.getBoundingClientRect().width);
      };
      track.style.animation = 'none'; // take over from the CSS fallback
      measure();
      window.addEventListener('load', measure);
      if ('ResizeObserver' in window) new ResizeObserver(measure).observe(track);
      else window.addEventListener('resize', measure);
      if (marquee) {
        marquee.addEventListener('mouseenter', function () { paused = true; });
        marquee.addEventListener('mouseleave', function () { paused = false; });
      }
      var step = function (ts) {
        if (last === null) last = ts;
        var dt = Math.min(ts - last, 100); // clamp jumps after tab switches
        last = ts;
        if (!paused && half > 0) {
          x = (x + (dt * SPEED) / 1000) % half;
          track.style.transform = 'translate3d(' + (-x) + 'px,0,0)';
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
})();
