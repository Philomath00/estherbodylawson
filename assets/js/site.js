/* Esther Body-Lawson — shared site behavior (vanilla JS, no build step). */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Mobile nav ---- */
  var menuBtn = document.querySelector('[data-menu-toggle]');
  var closeBtn = document.querySelector('[data-menu-close]');
  var overlay = document.querySelector('[data-nav-overlay]');
  function setMenu(open) {
    if (!overlay) return;
    overlay.classList.toggle('is-open', open);
    overlay.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(!overlay.classList.contains('is-open')); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ---- Back-to-top + scroll progress ring ---- */
  var toTop = document.querySelector('[data-to-top]');
  var ring = toTop ? toTop.querySelector('.ring circle') : null;
  var CIRC = 163.4;
  function onScroll() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? window.scrollY / h : 0;
    if (toTop) toTop.classList.toggle('is-visible', p > 0.06);
    if (ring) ring.style.strokeDashoffset = (CIRC * (1 - p)).toFixed(1);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });

  /* ---- Reveal-on-scroll ---- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) { el.classList.add('is-visible'); return; }
      io.observe(el);
    });
  } else {
    document.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---- Count-up numbers (data-counter-to="12" data-counter-suffix="+") ---- */
  var counters = document.querySelectorAll('[data-counter-to]');
  if (counters.length) {
    var animateCounter = function (el) {
      var to = parseFloat(el.getAttribute('data-counter-to'));
      var suffix = el.getAttribute('data-counter-suffix') || '';
      if (reduceMotion) { el.textContent = to + suffix; return; }
      var t0 = performance.now(), dur = 1600;
      function step(now) {
        var k = Math.min(1, (now - t0) / dur);
        var eased = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(to * eased) + suffix;
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    };
    if ('IntersectionObserver' in window) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { animateCounter(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.3 });
      counters.forEach(function (el) { cio.observe(el); });
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* ---- Capability bars (data-bar-to="95") ---- */
  document.querySelectorAll('[data-bar-to]').forEach(function (wrap) {
    var fill = wrap.querySelector('.bar-fill');
    var pct = wrap.querySelector('.bar-pct');
    var to = parseFloat(wrap.getAttribute('data-bar-to'));
    function set(v) { if (fill) fill.style.width = v + '%'; if (pct) pct.textContent = Math.round(v) + '%'; }
    set(0);
    function run() {
      if (reduceMotion) { set(to); return; }
      var t0 = performance.now(), dur = 1800;
      function step(now) {
        var k = Math.min(1, (now - t0) / dur);
        set(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if ('IntersectionObserver' in window) {
      var bio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { run(); bio.unobserve(en.target); } });
      }, { threshold: 0.3 });
      bio.observe(wrap);
    } else { run(); }
  });

  /* ---- Testimonial carousel ---- */
  var tWrap = document.querySelector('[data-testimonials]');
  if (tWrap) {
    var quotes = Array.prototype.slice.call(tWrap.querySelectorAll('[data-t-quote]'));
    var slides = Array.prototype.slice.call(tWrap.querySelectorAll('[data-t-slide]'));
    var dots = Array.prototype.slice.call(tWrap.querySelectorAll('[data-t-dot]'));
    var countEl = tWrap.querySelector('[data-t-count]');
    var total = slides.length;
    var cur = 0;
    function showT(i) {
      cur = (i + total) % total;
      quotes.forEach(function (q, idx) { q.hidden = idx !== cur; });
      slides.forEach(function (s, idx) { s.hidden = idx !== cur; });
      dots.forEach(function (d, idx) {
        var on = idx === cur;
        d.style.width = on ? '28px' : '8px';
        d.style.background = on ? '#151515' : '#D2CECC';
      });
      if (countEl) countEl.textContent = '0' + (cur + 1) + ' / 0' + total;
    }
    dots.forEach(function (d, idx) { d.addEventListener('click', function () { showT(idx); }); });
    var prevBtn = tWrap.querySelector('[data-t-prev]');
    var nextBtn = tWrap.querySelector('[data-t-next]');
    if (prevBtn) prevBtn.addEventListener('click', function () { showT(cur - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { showT(cur + 1); });
    showT(0);
  }

  /* ---- Service shot switcher (services.html branding block) ---- */
  var shotWrap = document.querySelector('[data-shot-switcher]');
  if (shotWrap) {
    var shotBtns = Array.prototype.slice.call(shotWrap.querySelectorAll('[data-shot-pick]'));
    var shotImg = shotWrap.querySelector('[data-shot-img]');
    var shotUrl = shotWrap.querySelector('[data-shot-url]');
    shotBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        shotBtns.forEach(function (b) { b.style.background = 'transparent'; });
        btn.style.background = '#A18BE8';
        if (shotImg) { shotImg.src = btn.getAttribute('data-shot-src'); shotImg.alt = btn.getAttribute('data-shot-alt'); }
        if (shotUrl) shotUrl.textContent = btn.getAttribute('data-shot-domain');
      });
    });
  }

  /* ---- Portfolio filter tabs ---- */
  var tabs = document.querySelectorAll('[data-filter-tab]');
  if (tabs.length) {
    var sections = document.querySelectorAll('[data-filter-section]');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var f = tab.getAttribute('data-filter-tab');
        tabs.forEach(function (t) { t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); });
        sections.forEach(function (s) {
          var show = f === 'all' || s.getAttribute('data-filter-section') === f;
          s.hidden = !show;
        });
      });
    });
  }

  /* ---- Show more (NGO gallery) ---- */
  document.querySelectorAll('[data-show-more]').forEach(function (btn) {
    var targetSel = btn.getAttribute('data-show-more');
    var items = document.querySelectorAll(targetSel);
    var moreLabel = btn.getAttribute('data-more-label') || 'Show all';
    var lessLabel = btn.getAttribute('data-less-label') || 'Show fewer';
    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      items.forEach(function (it, i) { if (i >= 8) it.hidden = expanded; });
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      btn.textContent = expanded ? moreLabel : lessLabel;
    });
  });

  /* ---- Lightbox ---- */
  var lightbox = document.querySelector('[data-lightbox]');
  if (lightbox) {
    var lbImg = lightbox.querySelector('img');
    var lbCount = lightbox.querySelector('[data-lb-count]');
    var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-lb-trigger]'));
    var lbCur = 0;
    function openLb(i) {
      lbCur = i;
      var t = triggers[lbCur];
      lbImg.src = t.getAttribute('data-lb-src');
      lbImg.alt = t.getAttribute('data-lb-alt') || '';
      if (lbCount) lbCount.textContent = (lbCur + 1) + ' / ' + triggers.length;
      lightbox.classList.add('is-open');
    }
    function stepLb(d) { openLb((lbCur + d + triggers.length) % triggers.length); }
    triggers.forEach(function (t, i) { t.addEventListener('click', function () { openLb(i); }); });
    var lbClose = lightbox.querySelector('[data-lb-close]');
    var lbPrev = lightbox.querySelector('[data-lb-prev]');
    var lbNext = lightbox.querySelector('[data-lb-next]');
    if (lbClose) lbClose.addEventListener('click', function () { lightbox.classList.remove('is-open'); });
    if (lbPrev) lbPrev.addEventListener('click', function (e) { e.stopPropagation(); stepLb(-1); });
    if (lbNext) lbNext.addEventListener('click', function (e) { e.stopPropagation(); stepLb(1); });
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) lightbox.classList.remove('is-open'); });
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') lightbox.classList.remove('is-open');
      if (e.key === 'ArrowRight') stepLb(1);
      if (e.key === 'ArrowLeft') stepLb(-1);
    });
  }

  /* ---- Copy-link button (article pages) ---- */
  document.querySelectorAll('[data-copy-link]').forEach(function (btn) {
    var defaultLabel = btn.textContent;
    btn.addEventListener('click', function () {
      var url = window.location.href;
      var done = function () {
        btn.textContent = 'Link copied';
        btn.style.background = '#A18BE8';
        setTimeout(function () { btn.textContent = defaultLabel; btn.style.background = 'transparent'; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, done);
      } else { done(); }
    });
  });

  /* ---- Contact form ---- */
  var form = document.querySelector('[data-contact-form]');
  if (form) {
    var successEl = document.querySelector('[data-form-success]');
    var alertEl = document.querySelector('[data-form-alert]');
    var submitBtn = form.querySelector('[data-submit-btn]');
    var serviceInput = form.querySelector('input[name="service"]');
    var serviceOptions = Array.prototype.slice.call(form.querySelectorAll('[data-service-option]'));

    serviceOptions.forEach(function (opt) {
      opt.addEventListener('click', function () {
        serviceOptions.forEach(function (o) { o.setAttribute('aria-checked', 'false'); o.classList.remove('selected'); });
        opt.setAttribute('aria-checked', 'true');
        if (serviceInput) serviceInput.value = opt.getAttribute('data-service-option');
        clearFieldError('service');
      });
    });

    function fieldWrap(name) { return form.querySelector('[data-field="' + name + '"]'); }
    function setFieldError(name, msg) {
      var wrap = fieldWrap(name);
      if (!wrap) return;
      wrap.classList.add('has-error');
      var err = wrap.querySelector('.field-error');
      if (err) { err.textContent = msg; err.hidden = false; }
    }
    function clearFieldError(name) {
      var wrap = fieldWrap(name);
      if (!wrap) return;
      wrap.classList.remove('has-error');
      var err = wrap.querySelector('.field-error');
      if (err) err.hidden = true;
    }

    function validate(data) {
      var errors = {};
      if (!data.name.trim()) errors.name = 'Please enter your full name.';
      if (!data.email.trim()) errors.email = 'Please enter your email address.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) errors.email = 'That email address doesn’t look right.';
      if (!data.service) errors.service = 'Please choose a service.';
      if (data.details.trim().length < 10) errors.details = 'Please add a few words about your project.';
      return errors;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      var data = {
        name: (fd.get('name') || '').toString(),
        email: (fd.get('email') || '').toString(),
        organization: (fd.get('organization') || '').toString(),
        service: (fd.get('service') || '').toString(),
        details: (fd.get('details') || '').toString(),
        website: (fd.get('website') || '').toString()
      };
      ['name', 'email', 'service', 'details'].forEach(clearFieldError);
      if (alertEl) alertEl.hidden = true;

      var errors = validate(data);
      if (Object.keys(errors).length) {
        Object.keys(errors).forEach(function (k) { setFieldError(k, errors[k]); });
        return;
      }
      if (data.website) return; // honeypot

      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }
      fetch('contact.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (body) {
          if (!r.ok || !body.ok) throw new Error(body.error || ('HTTP ' + r.status));
          form.hidden = true;
          if (successEl) {
            successEl.hidden = false;
            var nameEl = successEl.querySelector('[data-success-name]');
            var emailEl = successEl.querySelector('[data-success-email]');
            if (nameEl) nameEl.textContent = data.name.trim().split(' ')[0] || 'there';
            if (emailEl) emailEl.textContent = data.email.trim();
          }
        });
      }).catch(function () {
        if (alertEl) alertEl.hidden = false;
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send Message'; }
      });
    });

    var resetBtn = document.querySelector('[data-form-reset]');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      form.reset();
      form.hidden = false;
      if (successEl) successEl.hidden = true;
      serviceOptions.forEach(function (o) { o.setAttribute('aria-checked', 'false'); });
      if (serviceInput) serviceInput.value = '';
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send Message'; }
    });
  }
})();
