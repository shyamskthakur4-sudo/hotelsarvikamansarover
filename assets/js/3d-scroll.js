/**
 * HOTEL SARVIKA MANSAROVAR — EDITORIAL MOTION CHOREOGRAPHY
 * Restrained reveal transitions using cubic-bezier(0.22, 1, 0.36, 1)
 * Zero bouncing, zero 3D card tilt, full prefers-reduced-motion respect
 */

(function () {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Hairline Scroll Progress Bar (top 2px champagne stroke)
  const progressLine = document.createElement('div');
  progressLine.className = 'scroll-progress-line';
  progressLine.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progressLine);

  let ticking = false;
  function updateProgress() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll > 0) {
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      progressLine.style.width = `${pct.toFixed(1)}%`;
    }
    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(updateProgress);
        ticking = true;
      }
    },
    { passive: true }
  );

  // 2. Gentle Editorial Reveal (opacity 0 -> 1, y: 18px -> 0 over 0.7s, trigger once)
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const targets = document.querySelectorAll(
      '.section-header-editorial, .section-header-split, .editorial-split-12, .editorial-split-50, .ledger-entry, .gallery-card, .booking-form-panel, .policy-accordion'
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            entry.target.classList.remove('reveal-pending');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -30px 0px'
      }
    );

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        el.classList.add('reveal-pending');
        observer.observe(el);
      }
    });
  }
})();
