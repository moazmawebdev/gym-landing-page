/* ==========================================================================
   FORGE ATHLETIC — interactions
   ========================================================================== */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     Scroll progress rail
  --------------------------------------------------------------------- */
  var progressFill = document.getElementById('progressFill');
  function updateProgress() {
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressFill) progressFill.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------------------------------------------------------------------
     Nav: scrolled state + mobile menu
  --------------------------------------------------------------------- */
  var nav = document.getElementById('mainNav');
  function updateNavState() {
    if (!nav) return;
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  window.addEventListener('scroll', updateNavState, { passive: true });
  updateNavState();

  var burger = document.getElementById('navBurger');
  var navLinks = document.getElementById('navLinks');
  if (burger && navLinks) {
    burger.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('open');
      burger.classList.toggle('open', isOpen);
      burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    document.querySelectorAll('[data-nav]').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------------------------------------------------------------------
     Reveal-on-scroll (IntersectionObserver)
  --------------------------------------------------------------------- */
  var revealEls = document.querySelectorAll('.reveal, .reveal-stagger');
  if ('IntersectionObserver' in window && !prefersReduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------------------------------------------------------------------
     Count-up numbers (hero ticker + results stats)
  --------------------------------------------------------------------- */
  function formatCount(value, decimals, suffix) {
    var v = decimals ? value.toFixed(decimals) : Math.round(value).toLocaleString('en-US');
    return v + (suffix || '');
  }

  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var decimalPlace = el.getAttribute('data-decimal');
    var decimals = decimalPlace ? 1 : 0;
    var displayTarget = decimalPlace ? target / 10 : target;

    if (prefersReduced) {
      el.textContent = formatCount(displayTarget, decimals, suffix);
      return;
    }

    var duration = 1600;
    var startTime = null;

    function step(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); /* ease-out cubic */
      var current = displayTarget * eased;
      el.textContent = formatCount(current, decimals, suffix);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = formatCount(displayTarget, decimals, suffix);
    }
    requestAnimationFrame(step);
  }

  var countEls = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    countEls.forEach(function (el) { countIO.observe(el); });
  } else {
    countEls.forEach(animateCount);
  }

  /* ---------------------------------------------------------------------
     Pricing toggle (monthly / quarterly / yearly)
  --------------------------------------------------------------------- */
  var toggle = document.getElementById('pricingToggle');
  if (toggle) {
    var toggleBtns = toggle.querySelectorAll('button');
    var priceEls = document.querySelectorAll('.price-amount .val');
    var perEls = document.querySelectorAll('.price-amount .per');
    var periodIndex = { monthly: 0, quarterly: 1, yearly: 2 };
    var periodLabel = { monthly: '/mo', quarterly: '/qtr', yearly: '/yr' };

    toggleBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        toggleBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var period = btn.getAttribute('data-period');
        var idx = periodIndex[period];

        priceEls.forEach(function (el) {
          var prices = el.getAttribute('data-price').split(',');
          var num = parseInt(prices[idx], 10);
          el.textContent = num.toLocaleString('en-US');
        });
        perEls.forEach(function (el) { el.textContent = periodLabel[period]; });
      });
    });
  }

  /* ---------------------------------------------------------------------
     Testimonial carousel
  --------------------------------------------------------------------- */
  var track = document.getElementById('testiTrack');
  var dotsWrap = document.getElementById('testiDots');
  if (track && dotsWrap) {
    var cards = track.children;
    var perView = window.innerWidth <= 900 ? 1 : 3;
    var total = cards.length;
    var pages = Math.max(1, total - perView + 1);
    var current = 0;
    var autoTimer;

    function buildDots() {
      dotsWrap.innerHTML = '';
      var pageCount = Math.ceil(total / perView);
      for (var i = 0; i < pageCount; i++) {
        var dot = document.createElement('button');
        dot.className = 'testi-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Go to testimonial group ' + (i + 1));
        (function (idx) {
          dot.addEventListener('click', function () { goTo(idx * perView); });
        })(i);
        dotsWrap.appendChild(dot);
      }
    }

    function goTo(index) {
      perView = window.innerWidth <= 900 ? 1 : 3;
      var maxIndex = Math.max(0, total - perView);
      current = Math.max(0, Math.min(index, maxIndex));
      var cardWidth = cards[0].getBoundingClientRect().width;
      var gap = 22;
      track.style.transform = 'translateX(-' + (current * (cardWidth + gap)) + 'px)';

      var pageCount = Math.ceil(total / perView);
      var activePage = Math.round(current / perView);
      var dots = dotsWrap.querySelectorAll('.testi-dot');
      dots.forEach(function (d, i) { d.classList.toggle('active', i === activePage); });
    }

    function nextSlide() {
      perView = window.innerWidth <= 900 ? 1 : 3;
      var maxIndex = Math.max(0, total - perView);
      var next = current + perView > maxIndex ? 0 : current + perView;
      goTo(next);
    }

    function startAuto() {
      if (prefersReduced) return;
      stopAuto();
      autoTimer = setInterval(nextSlide, 5500);
    }
    function stopAuto() { if (autoTimer) clearInterval(autoTimer); }

    buildDots();
    startAuto();

    track.addEventListener('mouseenter', stopAuto);
    track.addEventListener('mouseleave', startAuto);

    window.addEventListener('resize', function () {
      buildDots();
      goTo(0);
    });
  }

  /* ---------------------------------------------------------------------
     Hero floating particles — generated once, always animating (CSS-driven)
  --------------------------------------------------------------------- */
  var particleHost = document.getElementById('heroParticles');
  if (particleHost && !prefersReduced) {
    var particleCount = window.innerWidth < 640 ? 10 : 18;
    for (var p = 0; p < particleCount; p++) {
      var dot = document.createElement('span');
      dot.className = 'particle';
      var left = Math.random() * 100;
      var duration = 9 + Math.random() * 10;
      var delay = Math.random() * -18;
      var drift = (Math.random() * 60 - 30) + 'px';
      var size = 2 + Math.random() * 3;
      dot.style.left = left + '%';
      dot.style.width = size + 'px';
      dot.style.height = size + 'px';
      dot.style.animationDuration = duration + 's';
      dot.style.animationDelay = delay + 's';
      dot.style.setProperty('--drift', drift);
      particleHost.appendChild(dot);
    }
  }

  /* ---------------------------------------------------------------------
     Hero ambient spotlight — follows cursor across the hero background
  --------------------------------------------------------------------- */
  var heroSection = document.getElementById('top');
  var heroBg = heroSection ? heroSection.querySelector('.hero-bg') : null;
  if (heroSection && heroBg && !prefersReduced && window.matchMedia('(hover: hover)').matches) {
    heroSection.addEventListener('mousemove', function (e) {
      var rect = heroSection.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width) * 100;
      var y = ((e.clientY - rect.top) / rect.height) * 100;
      heroBg.style.setProperty('--mx', x + '%');
      heroBg.style.setProperty('--my', y + '%');
    });
  }

  /* ---------------------------------------------------------------------
     Cursor-following spotlight for cards (feature / program / price)
  --------------------------------------------------------------------- */
  function attachSpotlight(selector) {
    if (prefersReduced || !window.matchMedia('(hover: hover)').matches) return;
    document.querySelectorAll(selector).forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = ((e.clientX - rect.left) / rect.width) * 100;
        var y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', x + '%');
        card.style.setProperty('--my', y + '%');
      });
    });
  }
  attachSpotlight('.feature-card');
  attachSpotlight('.program-card');
  attachSpotlight('.price-card');

  /* ---------------------------------------------------------------------
     3D tilt on program cards — subtle, resets on leave
  --------------------------------------------------------------------- */
  if (!prefersReduced && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.program-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        var rotateY = px * 10;
        var rotateX = py * -10;
        card.style.transform = 'perspective(1200px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) translateY(-4px)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ---------------------------------------------------------------------
     Magnetic buttons — nudges toward the cursor on hover
  --------------------------------------------------------------------- */
  if (!prefersReduced && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.btn-primary').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var rect = btn.getBoundingClientRect();
        var x = (e.clientX - rect.left - rect.width / 2) * 0.25;
        var y = (e.clientY - rect.top - rect.height / 2) * 0.35;
        btn.style.transform = 'translate(' + x + 'px,' + (y - 3) + 'px)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
      });
    });
  }

  /* ---------------------------------------------------------------------
     Newsletter form (front-end only demo)
  --------------------------------------------------------------------- */
  var form = document.getElementById('newsletterForm');
  var note = document.getElementById('formNote');
  if (form && note) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      note.textContent = "You're on the list — welcome to Forge.";
      note.style.color = 'var(--brass)';
      form.reset();
    });
  }

  /* ---------------------------------------------------------------------
     Smooth scroll offset for fixed nav (anchor links)
  --------------------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var offset = 84;
      var top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: top, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  });

})();