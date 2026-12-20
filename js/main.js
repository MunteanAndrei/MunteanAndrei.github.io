/* ============================================================
   Andrei-Emil Muntean — B2B Cloud FinOps, Data & AI Engineering
   Zero-dependency vanilla JS — instant load, high conversion
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Configuration (update these 2 URLs when ready) ---------- */
  var SITE_CONFIG = {
    email: 'muntean.andrei_emil@outlook.com',
    // Paste your Cal.com or Calendly 15-min discovery call link here:
    // e.g. 'https://cal.com/andrei-muntean/15min'
    bookingUrl: '',
    // Optional Formspree / Web3Forms endpoint for direct form submissions:
    // e.g. 'https://formspree.io/f/xxxxxxxx'
    formEndpoint: ''
  };

  /* ---------- Configure Booking Buttons ---------- */
  var bookingLinks = document.querySelectorAll('[data-booking-link]');
  if (SITE_CONFIG.bookingUrl) {
    bookingLinks.forEach(function (link) {
      link.setAttribute('href', SITE_CONFIG.bookingUrl);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener');
    });
  } else {
    bookingLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var formEl = document.getElementById('inquiryForm');
        var msgEl = document.getElementById('inqMessage');
        var nameEl = document.getElementById('inqName');
        if (formEl) {
          formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (msgEl && !msgEl.value.trim()) {
            msgEl.value = 'Hi Andrei — I would like to schedule a 15-minute discovery call to discuss our cloud/FinOps setup.';
          }
          setTimeout(function () {
            if (nameEl) nameEl.focus();
          }, 420);
        }
      });
    });
  }

  /* ---------- Sticky Nav & Active Link Tracking ---------- */
  var nav = document.getElementById('nav');
  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 18);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var navAnchors = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[data-nav]'));
  var trackedSections = navAnchors
    .map(function (a) { return document.getElementById(a.getAttribute('data-nav')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && trackedSections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          navAnchors.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('data-nav') === id);
          });
        }
      });
    }, { rootMargin: '-32% 0px -56% 0px', threshold: 0 });

    trackedSections.forEach(function (sec) { navObserver.observe(sec); });
  }

  /* ---------- Mobile Menu ---------- */
  var burger = document.getElementById('burger');
  var mobileMenu = document.getElementById('mobileMenu');

  function setMenuOpen(open) {
    document.body.classList.toggle('menu-open', open);
    if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (mobileMenu) mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  if (burger && mobileMenu) {
    burger.addEventListener('click', function () {
      setMenuOpen(!document.body.classList.contains('menu-open'));
    });

    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenuOpen(false); });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
        setMenuOpen(false);
        burger.focus();
      }
    });
  }

  /* ---------- Subtle Scroll Reveals ---------- */
  var reveals = document.querySelectorAll('.reveal');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var revealIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealIo.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    reveals.forEach(function (el) { revealIo.observe(el); });
  }

  /* ---------- Interactive Cloud FinOps Savings Estimator ---------- */
  var spendSlider = document.getElementById('spendSlider');
  var spendReadout = document.getElementById('spendReadout');
  var maturityButtons = document.querySelectorAll('.maturity-btn');
  var estAnnualRange = document.getElementById('estAnnualRange');
  var estMonthlySub = document.getElementById('estMonthlySub');
  var estRecBox = document.getElementById('estRecBox');
  var estApplyBtn = document.getElementById('estApplyBtn');

  var MATURITY_PROFILES = {
    low: {
      lowPct: 0.18,
      highPct: 0.28,
      label: 'Ad-hoc spend / minimal tagging',
      recTitle: 'Recommended starting scope: 2-Week Cloud Cost & FinOps Audit',
      recBody: 'Quick-win waste cleanup + tagging & allocation blueprint so the audit pays for itself in the first quarter.'
    },
    mid: {
      lowPct: 0.12,
      highPct: 0.20,
      label: 'Basic visibility / no chargeback',
      recTitle: 'Recommended starting scope: FinOps Audit + FOCUS Cost Allocation Sprint',
      recBody: 'Combine right-sizing & commitment analysis with automated showback/chargeback rules across teams.'
    },
    high: {
      lowPct: 0.08,
      highPct: 0.15,
      label: 'Multi-account scale / unit economics',
      recTitle: 'Recommended starting scope: FOCUS Governance & Unit-Cost Architecture',
      recBody: 'Standardize multi-account AWS/Azure cost data to FOCUS, allocate shared costs cleanly, and optimize Athena/data workloads.'
    }
  };

  var currentMaturity = 'low';

  function formatEuroK(amountK) {
    if (amountK >= 1000) {
      return '€' + (amountK / 1000).toFixed(2).replace(/\.00$/, '') + 'M';
    }
    return '€' + Math.round(amountK) + 'k';
  }

  function updateEstimator() {
    if (!spendSlider) return;
    var monthlyK = parseInt(spendSlider.value, 10);
    var profile = MATURITY_PROFILES[currentMaturity] || MATURITY_PROFILES.low;

    var monthlyLow = monthlyK * profile.lowPct;
    var monthlyHigh = monthlyK * profile.highPct;
    var annualLow = monthlyLow * 12;
    var annualHigh = monthlyHigh * 12;

    if (spendReadout) {
      var prefix = monthlyK >= 250 ? '€250,000+ / mo' : '€' + (monthlyK * 1000).toLocaleString('en-US') + ' / mo';
      spendReadout.textContent = prefix;
    }
    if (estAnnualRange) {
      estAnnualRange.textContent = formatEuroK(annualLow) + ' – ' + formatEuroK(annualHigh) + ' / yr';
    }
    if (estMonthlySub) {
      estMonthlySub.textContent =
        'Approx. €' + monthlyLow.toFixed(1) + 'k – €' + monthlyHigh.toFixed(1) + 'k/mo (' +
        Math.round(profile.lowPct * 100) + '%–' + Math.round(profile.highPct * 100) + '% typical waste range)';
    }
    if (estRecBox) {
      estRecBox.innerHTML = '<strong>' + profile.recTitle + '</strong>' + profile.recBody;
    }
  }

  if (spendSlider) {
    spendSlider.addEventListener('input', updateEstimator);
    maturityButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentMaturity = btn.getAttribute('data-maturity') || 'low';
        maturityButtons.forEach(function (b) {
          var isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-checked', isActive ? 'true' : 'false');
        });
        updateEstimator();
      });
    });
    updateEstimator();
  }

  /* ---------- Pre-fill Inquiry Form from Service CTAs or Estimator ---------- */
  var inqService = document.getElementById('inqService');
  var inqSpend = document.getElementById('inqSpend');
  var inqMessage = document.getElementById('inqMessage');
  var inqName = document.getElementById('inqName');

  function focusInquiry(serviceName, spendValue, prefillMessage) {
    if (inqService && serviceName) inqService.value = serviceName;
    if (inqSpend && spendValue) inqSpend.value = spendValue;
    if (inqMessage && prefillMessage) {
      inqMessage.value = prefillMessage;
      inqMessage.style.height = 'auto';
      inqMessage.style.height = Math.max(128, inqMessage.scrollHeight + 4) + 'px';
    }

    var contactSection = document.getElementById('contact');
    if (contactSection) contactSection.scrollIntoView({ behavior: 'smooth' });
    setTimeout(function () {
      if (inqName) inqName.focus();
    }, 450);
  }

  document.querySelectorAll('[data-service]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var svc = btn.getAttribute('data-service');
      focusInquiry(svc, null, '');
    });
  });

  if (estApplyBtn && spendSlider) {
    estApplyBtn.addEventListener('click', function () {
      var monthlyK = parseInt(spendSlider.value, 10);
      var profile = MATURITY_PROFILES[currentMaturity] || MATURITY_PROFILES.low;
      var spendBucket = '€10k – €50k / mo';
      if (monthlyK < 10) spendBucket = 'Under €10k / mo';
      else if (monthlyK > 150) spendBucket = '€150k+ / mo';
      else if (monthlyK > 50) spendBucket = '€50k – €150k / mo';

      var prefill =
        'Monthly cloud spend: ~€' + monthlyK + 'k/mo (' + profile.label + '). ' +
        'Interested in scoping a Cloud Cost & FinOps Audit and discussing quick-win savings + FOCUS cost allocation.';

      focusInquiry('Cloud Cost & FinOps Audit', spendBucket, prefill);
    });
  }

  /* ---------- Copy Direct Email Button ---------- */
  var copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', function () {
      var email = copyEmailBtn.getAttribute('data-email') || SITE_CONFIG.email;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          copyEmailBtn.textContent = 'Copied';
          copyEmailBtn.classList.add('copied');
          setTimeout(function () {
            copyEmailBtn.textContent = 'Copy';
            copyEmailBtn.classList.remove('copied');
          }, 2200);
        });
      } else {
        window.location.href = 'mailto:' + email;
      }
    });
  }

  /* ---------- Quick Project Brief Form ---------- */
  var inquiryForm = document.getElementById('inquiryForm');
  var formStatus = document.getElementById('formStatus');
  var submitBtn = document.getElementById('inqSubmitBtn');

  function showStatus(html, isError) {
    if (!formStatus) return;
    formStatus.innerHTML = html;
    formStatus.classList.toggle('error', !!isError);
    formStatus.classList.add('visible');
  }

  if (inquiryForm) {
    inquiryForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = (document.getElementById('inqName').value || '').trim();
      var email = (document.getElementById('inqEmail').value || '').trim();
      var service = document.getElementById('inqService').value;
      var spend = document.getElementById('inqSpend').value;
      var company = (document.getElementById('inqCompany').value || '').trim();
      var message = (document.getElementById('inqMessage').value || '').trim();

      if (!name || !email || !message) {
        showStatus('Please fill in your name, work email, and a short note about what you want to solve.', true);
        return;
      }

      var emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailValid) {
        showStatus('Please enter a valid work email address.', true);
        return;
      }

      var briefText = [
        'Name: ' + name,
        'Email: ' + email,
        company ? 'Company / Role: ' + company : null,
        'Focus Area: ' + service,
        spend && spend !== 'Not specified' ? 'Monthly Cloud Spend: ' + spend : null,
        '',
        'Context:',
        message
      ].filter(function (line) { return line !== null; }).join('\n');

      if (SITE_CONFIG.formEndpoint) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';

        fetch(SITE_CONFIG.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ name: name, email: email, company: company, service: service, spend: spend, message: message })
        })
          .then(function (res) {
            if (!res.ok) throw new Error('Submission failed');
            inquiryForm.reset();
            showStatus('Thanks, ' + name.replace(/</g, '&lt;') + '. Your brief has been sent — I will reply within 1 business day.', false);
          })
          .catch(function () {
            showStatus('Direct submission had a hiccup. Please email <a href="mailto:' + SITE_CONFIG.email + '">' + SITE_CONFIG.email + '</a> directly.', true);
          })
          .finally(function () {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Send inquiry →';
          });
        return;
      }

      // Static GitHub Pages fallback (works immediately without backend setup)
      var subject = '[B2B Inquiry] ' + service + ' — ' + (company || name);
      var mailtoHref = 'mailto:' + SITE_CONFIG.email +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(briefText);

      showStatus(
        'Your inquiry brief is ready. Click below to open it in your email app or copy it directly:' +
        '<div class="form-status-actions">' +
        '<a class="btn btn-accent btn-sm" href="' + mailtoHref + '">Open email draft ↗</a>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="copyBriefBtn">Copy brief to clipboard</button>' +
        '</div>',
        false
      );

      var copyBriefBtn = document.getElementById('copyBriefBtn');
      if (copyBriefBtn && navigator.clipboard && navigator.clipboard.writeText) {
        copyBriefBtn.addEventListener('click', function () {
          navigator.clipboard.writeText(briefText).then(function () {
            copyBriefBtn.textContent = 'Brief copied ✓';
          });
        });
      }
    });
  }

  /* ---------- Footer Year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
