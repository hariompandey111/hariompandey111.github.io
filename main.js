(() => {
  const EMAIL = 'pandeyhariom111@gmail.com';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Live IST clock in desk utility bar
  const clockEl = document.getElementById('ist-clock');
  function updateClock() {
    if (!clockEl) return;
    try {
      const now = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date());
      clockEl.textContent = `AHMEDABAD · ${now} IST`;
    } catch {
      clockEl.textContent = 'AHMEDABAD · IST';
    }
  }
  updateClock();
  setInterval(updateClock, 30000);

  // 2. GPU-composited scroll reading bar
  const barFill = document.getElementById('reading-bar-fill');
  let rafScheduled = false;
  function updateScrollBar() {
    rafScheduled = false;
    if (!barFill) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    barFill.style.transform = `scaleX(${progress.toFixed(4)})`;
  }
  window.addEventListener(
    'scroll',
    () => {
      if (!rafScheduled) {
        rafScheduled = true;
        requestAnimationFrame(updateScrollBar);
      }
    },
    { passive: true }
  );
  updateScrollBar();

  // 3. Staggered scroll reveals for sections, hairline rules, and colophon
  const revealTargets = document.querySelectorAll('.reveal-on-scroll, .draw-rule, .colophon');

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            if (entry.target.querySelector('.ledger')) {
              animateCounters(entry.target);
            }
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px 80px 0px', threshold: 0.01 }
    );
    revealTargets.forEach((el) => observer.observe(el));
  }

  // Trigger initial above-the-fold hairline immediately
  requestAnimationFrame(() => {
    document.querySelectorAll('.masthead .draw-rule').forEach((el) => el.classList.add('is-visible'));
  });

  // 4. Subtle count-up for numeric ledger metrics
  let countersAnimated = false;
  function animateCounters(scope) {
    if (countersAnimated || prefersReduced) return;
    countersAnimated = true;
    scope.querySelectorAll('[data-count]').forEach((el) => {
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const duration = 850;
      const start = performance.now();

      function step(now) {
        const t = Math.min(1, (now - start) / duration);
        // easeOutExpo
        const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        const val = Math.round(target * eased);
        el.textContent = `${val.toLocaleString('en-US')}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // 5. Experience Accordion + Expand/Collapse All
  const entries = Array.from(document.querySelectorAll('.entry'));
  const toggleAllBtn = document.getElementById('toggle-all-btn');

  function setEntryState(entry, open) {
    entry.classList.toggle('is-open', open);
    const trigger = entry.querySelector('.entry__trigger');
    if (trigger) trigger.setAttribute('aria-expanded', String(open));
  }

  function syncToggleAllLabel() {
    if (!toggleAllBtn) return;
    const allOpen = entries.every((e) => e.classList.contains('is-open'));
    toggleAllBtn.textContent = allOpen ? 'Collapse details' : 'Expand details';
    toggleAllBtn.setAttribute('aria-pressed', String(allOpen));
  }

  entries.forEach((entry) => {
    const trigger = entry.querySelector('.entry__trigger');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const next = !entry.classList.contains('is-open');
      setEntryState(entry, next);
      syncToggleAllLabel();
    });
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      const allOpen = entries.every((e) => e.classList.contains('is-open'));
      entries.forEach((e) => setEntryState(e, !allOpen));
      syncToggleAllLabel();
    });
  }
  syncToggleAllLabel();

  // 6. Save PDF (clean native print)
  const printBtn = document.getElementById('print-btn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  // 7. Copy email + toast
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-shown'), 2200);
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      showToast(`Copied ${EMAIL}`);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  }

  ['copy-email-top', 'copy-email-bottom'].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', copyEmail);
  });

  // 8. Quiet real-time paint stamp in colophon
  const perfStamp = document.getElementById('perf-stamp');
  window.addEventListener('load', () => {
    if (!perfStamp) return;
    const nav = performance.getEntriesByType('navigation')[0];
    const ms = nav && nav.domContentLoadedEventEnd > 0
      ? Math.round(nav.domContentLoadedEventEnd)
      : Math.round(performance.now());
    perfStamp.textContent = `STATIC SHEET · ${ms} MS READY`;
  });
})();
