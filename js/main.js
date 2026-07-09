/* ============================================================
   Andrei-Emil Muntean — Portfolio · main.js
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Preloader ---------- */
  var preCount = document.getElementById('preCount');
  var preBar = document.getElementById('preBar');
  var preLabel = document.getElementById('preLabel');
  var labels = [
    '// initializing data pipeline',
    '// provisioning infrastructure',
    '// optimizing cloud spend',
    '// rendering portfolio'
  ];

  function finishLoad() {
    document.body.classList.add('loaded');
  }

  if (reduceMotion) {
    finishLoad();
  } else {
    var progress = 0;
    var li = 0;
    var tick = setInterval(function () {
      progress += Math.random() * 14 + 5;
      if (progress >= 100) {
        progress = 100;
        clearInterval(tick);
        setTimeout(finishLoad, 260);
      }
      preCount.textContent = Math.floor(progress);
      preBar.style.width = progress + '%';
      var nl = Math.min(labels.length - 1, Math.floor(progress / 28));
      if (nl !== li) { li = nl; preLabel.textContent = labels[li]; }
    }, 110);
  }

  /* ---------- Smooth scroll (Lenis) ---------- */
  var lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new Lenis({ lerp: 0.16, wheelMultiplier: 1.25 });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
  }

  function scrollToTarget(hash) {
    var el = document.querySelector(hash);
    if (!el) return;
    if (lenis) { lenis.scrollTo(el, { offset: -20, duration: 1.4 }); }
    else { el.scrollIntoView({ behavior: 'smooth' }); }
  }

  document.querySelectorAll('[data-scroll]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var href = a.getAttribute('href');
      if (href && href.charAt(0) === '#') {
        e.preventDefault();
        document.body.classList.remove('menu-open');
        burger.setAttribute('aria-expanded', 'false');
        scrollToTarget(href === '#top' ? 'main' : href);
      }
    });
  });

  /* ---------- Navigation ---------- */
  var nav = document.getElementById('nav');
  var lastY = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    nav.classList.toggle('scrolled', y > 40);
    if (y > lastY && y > 300 && !document.body.classList.contains('menu-open')) {
      nav.classList.add('hidden');
    } else {
      nav.classList.remove('hidden');
    }
    lastY = y;

    /* fade WebGL canvas after hero */
    var canvas = document.getElementById('bg-canvas');
    if (canvas) {
      var h = window.innerHeight;
      var op = Math.max(0.14, 1 - (y / h) * 0.9);
      canvas.style.opacity = op.toFixed(3);
    }
  }, { passive: true });

  /* ---------- Mobile menu ---------- */
  var burger = document.getElementById('burger');
  var mobileMenu = document.getElementById('mobileMenu');
  burger.addEventListener('click', function () {
    var open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
  });

  /* ---------- Custom cursor ---------- */
  var ring = document.getElementById('cursorRing');
  var dot = document.getElementById('cursorDot');
  var fine = window.matchMedia('(pointer: fine)').matches;

  if (fine && !reduceMotion) {
    var mx = -100, my = -100, rx = -100, ry = -100;
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate(' + (mx - 2.5) + 'px,' + (my - 2.5) + 'px)';
      document.body.classList.remove('cursor-hidden');
    });
    document.addEventListener('mouseleave', function () {
      document.body.classList.add('cursor-hidden');
    });
    (function animRing() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = 'translate(' + (rx - 18) + 'px,' + (ry - 18) + 'px)';
      requestAnimationFrame(animRing);
    })();
    document.querySelectorAll('a, button, .project-card').forEach(function (el) {
      el.addEventListener('mouseenter', function () { ring.classList.add('is-hover'); });
      el.addEventListener('mouseleave', function () { ring.classList.remove('is-hover'); });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });

  document.querySelectorAll('.reveal, .about-media').forEach(function (el) { io.observe(el); });

  /* stagger siblings inside grids */
  ['.projects-grid', '.skills-grid', '.stats', '.edu-grid'].forEach(function (sel) {
    var parent = document.querySelector(sel);
    if (!parent) return;
    Array.prototype.forEach.call(parent.children, function (child, i) {
      child.style.transitionDelay = (i * 70) + 'ms';
    });
  });

  /* ---------- Animated counters ---------- */
  var counted = false;
  var statsEl = document.querySelector('.stats');
  if (statsEl) {
    var cio = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting && !counted) {
        counted = true;
        document.querySelectorAll('.stat-num').forEach(function (el) {
          var target = parseInt(el.getAttribute('data-count'), 10);
          var suffix = el.getAttribute('data-suffix') || '';
          var start = null;
          function step(ts) {
            if (!start) start = ts;
            var p = Math.min((ts - start) / 1300, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(eased * target) + (p === 1 ? suffix : '');
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        });
        cio.disconnect();
      }
    }, { threshold: 0.4 });
    cio.observe(statsEl);
  }

  /* ---------- Project card glow + tilt ---------- */
  if (fine && !reduceMotion) {
    document.querySelectorAll('.project-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var x = e.clientX - r.left;
        var y = e.clientY - r.top;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');
        var tiltX = ((y / r.height) - 0.5) * -4;
        var tiltY = ((x / r.width) - 0.5) * 4;
        card.style.transform = 'perspective(900px) rotateX(' + tiltX + 'deg) rotateY(' + tiltY + 'deg) translateY(-3px)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (fine && !reduceMotion) {
    document.querySelectorAll('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.22;
        var y = (e.clientY - r.top - r.height / 2) * 0.28;
        el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transform = '';
      });
    });
  }

  /* ---------- Year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
