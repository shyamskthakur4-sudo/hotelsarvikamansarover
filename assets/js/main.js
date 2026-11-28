/**
 * HOTEL SARVIKA MANSAROVAR — ARCHITECTURAL UI INTERACTIONS
 * Native <dialog> Mobile Drawer, 3-Slide Hero Crossfade, 01/02/03 Suite Switchers,
 * Rooms Mobile Segmented Tabs, Bento Gallery Filter, #0D0D0D Studio Lightbox & Scroll Reveal.
 */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 0. Top 2px Architectural Scroll Progress Hairline
  const progressLine = document.createElement('div');
  progressLine.className = 'scroll-progress-line';
  progressLine.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progressLine);

  let progressTicking = false;
  const updateScrollProgress = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll > 0) {
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      progressLine.style.width = `${pct.toFixed(1)}%`;
    }
    progressTicking = false;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!progressTicking) {
        requestAnimationFrame(updateScrollProgress);
        progressTicking = true;
      }
    },
    { passive: true }
  );

  // Helper: Safari light-dismiss fallback for <dialog closedby="any">
  const attachLightDismissFallback = (dialogEl) => {
    if (!dialogEl || 'closedBy' in HTMLDialogElement.prototype) return;
    const isOutside = (e) => {
      const r = dialogEl.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialogEl.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    dialogEl.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) dialogEl.close();
    });
  };

  // 1. Full-Screen #121212 Mobile Drawer (<dialog>)
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawerDialog');
  const drawerClose = document.getElementById('drawerClose');

  if (menuToggle && mobileDrawer) {
    attachLightDismissFallback(mobileDrawer);

    const openMobileDrawer = () => {
      menuToggle.setAttribute('aria-expanded', 'true');
      if (typeof mobileDrawer.showModal === 'function') {
        if (!mobileDrawer.open) mobileDrawer.showModal();
      } else {
        mobileDrawer.setAttribute('open', '');
      }
    };

    const closeMobileDrawer = () => {
      if (typeof mobileDrawer.close === 'function') mobileDrawer.close();
      else mobileDrawer.removeAttribute('open');
    };

    menuToggle.addEventListener('click', openMobileDrawer);
    drawerClose?.addEventListener('click', closeMobileDrawer);
    mobileDrawer.addEventListener('close', () => {
      menuToggle.setAttribute('aria-expanded', 'false');
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileDrawer);
    });
  }

  // 2. Full-Bleed Architectural Hero Crossfade Slider (01 / 03)
  const heroSection = document.querySelector('.hero-section');
  const heroSlides = Array.from(document.querySelectorAll('.hero-slide-item'));
  if (heroSection && heroSlides.length > 0) {
    const counterEl = document.getElementById('heroCounter');
    const indicatorsContainer = document.querySelector('.hero-progress-track');
    const prevBtn = document.querySelector('.hero-arrow-btn[data-direction="previous"]');
    const nextBtn = document.querySelector('.hero-arrow-btn[data-direction="next"]');
    const pauseBtn = document.getElementById('heroPauseBtn');
    const statusRegion = document.getElementById('heroCarouselStatus');

    let currentIdx = 0;
    let userPaused = prefersReducedMotion;
    let autoplayTimer = null;

    const indicatorBtns = [];
    if (indicatorsContainer) {
      indicatorsContainer.innerHTML = '';
      heroSlides.forEach((slide, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hero-progress-btn';
        btn.setAttribute('aria-label', slide.getAttribute('data-label') || `Show slide ${i + 1}`);
        btn.innerHTML = '<span class="hero-progress-bar" aria-hidden="true"></span>';
        btn.addEventListener('click', () => {
          setSlide(i, true);
          resetAutoplay();
        });
        indicatorsContainer.appendChild(btn);
        indicatorBtns.push(btn);
      });
    }

    const setSlide = (idx, announce = false) => {
      const total = heroSlides.length;
      currentIdx = ((idx % total) + total) % total;

      heroSlides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === currentIdx);
      });
      indicatorBtns.forEach((btn, i) => {
        if (i === currentIdx) btn.setAttribute('aria-current', 'true');
        else btn.removeAttribute('aria-current');
      });
      if (counterEl) {
        counterEl.textContent = `${String(currentIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      }
      if (announce && statusRegion) {
        statusRegion.textContent = `Slide ${currentIdx + 1} of ${total}: ${heroSlides[currentIdx].getAttribute('data-label') || ''}`;
      }
    };

    const startAutoplay = () => {
      if (userPaused || prefersReducedMotion || autoplayTimer) return;
      autoplayTimer = setInterval(() => {
        if (!document.hidden) setSlide(currentIdx + 1, false);
      }, 5500);
    };

    const stopAutoplay = () => {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    };

    const resetAutoplay = () => {
      stopAutoplay();
      startAutoplay();
    };

    const syncPauseBtn = () => {
      if (!pauseBtn) return;
      pauseBtn.setAttribute('aria-label', userPaused ? 'Play hero slideshow' : 'Pause hero slideshow');
      pauseBtn.innerHTML = userPaused
        ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>'
        : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>';
    };

    prevBtn?.addEventListener('click', () => {
      setSlide(currentIdx - 1, true);
      resetAutoplay();
    });

    nextBtn?.addEventListener('click', () => {
      setSlide(currentIdx + 1, true);
      resetAutoplay();
    });

    pauseBtn?.addEventListener('click', () => {
      userPaused = !userPaused;
      syncPauseBtn();
      if (userPaused) stopAutoplay();
      else startAutoplay();
    });

    heroSection.addEventListener('pointerenter', stopAutoplay);
    heroSection.addEventListener('pointerleave', startAutoplay);
    heroSection.addEventListener('focusin', stopAutoplay);
    heroSection.addEventListener('focusout', (e) => {
      if (!heroSection.contains(e.relatedTarget)) startAutoplay();
    });

    // Touch swipe on hero
    let startX = 0;
    let startY = 0;
    heroSection.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      },
      { passive: true }
    );
    heroSection.addEventListener(
      'touchend',
      (e) => {
        if (e.changedTouches.length !== 1) return;
        if (e.target.closest('.hero-availability-bar')) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          setSlide(currentIdx + (dx < 0 ? 1 : -1), true);
          resetAutoplay();
        }
      },
      { passive: true }
    );

    setSlide(0, false);
    syncPauseBtn();
    startAutoplay();
  }

  // 3. Suites 01 / 02 / 03 Photo Switcher
  document.querySelectorAll('.col-media-7').forEach((mediaCol) => {
    const mainImg = mediaCol.querySelector('.photo-frame-43 img');
    const captionEl = mediaCol.querySelector('.suite-angle-caption');
    const angleBtns = Array.from(mediaCol.querySelectorAll('.suite-angle-btn'));

    angleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-img-src');
        const alt = btn.getAttribute('data-img-alt');
        const caption = btn.getAttribute('data-caption');
        if (!mainImg || !src || mainImg.getAttribute('src') === src) return;

        angleBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        if (captionEl && caption) captionEl.textContent = caption;

        mainImg.style.opacity = '0.35';
        setTimeout(() => {
          mainImg.src = src;
          if (alt) mainImg.alt = alt;
          mainImg.style.opacity = '1';
        }, prefersReducedMotion ? 0 : 150);
      });
    });
  });

  // 4. Parmpara Dining Photo Switcher
  const diningMainPhoto = document.getElementById('diningMainPhoto');
  const diningThumbRow = document.getElementById('diningThumbRow');
  if (diningMainPhoto && diningThumbRow) {
    const btns = Array.from(diningThumbRow.querySelectorAll('.dining-switch-btn'));
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-img-src');
        const alt = btn.getAttribute('data-img-alt');
        if (!src || diningMainPhoto.getAttribute('src') === src) return;

        btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        diningMainPhoto.style.opacity = '0.35';
        setTimeout(() => {
          diningMainPhoto.src = src;
          if (alt) diningMainPhoto.alt = alt;
          diningMainPhoto.style.opacity = '1';
        }, prefersReducedMotion ? 0 : 150);
      });
    });
  }

  // 5. /rooms Mobile 2-Tab Comparison Switcher
  const compareTabs = Array.from(document.querySelectorAll('.compare-tab-btn'));
  const comparePanels = Array.from(document.querySelectorAll('.compare-tabpanel'));
  if (compareTabs.length > 0 && comparePanels.length > 0) {
    const activateTab = (tab) => {
      compareTabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.setAttribute('tabindex', selected ? '0' : '-1');
      });
      comparePanels.forEach((panel) => {
        const match = panel.getAttribute('aria-labelledby') === tab.id;
        panel.hidden = !match;
        if (match) panel.setAttribute('tabindex', '0');
        else panel.removeAttribute('tabindex');
      });
    };

    compareTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activateTab(tab));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const nextIdx = (index + (e.key === 'ArrowRight' ? 1 : -1) + compareTabs.length) % compareTabs.length;
          compareTabs[nextIdx].focus();
          activateTab(compareTabs[nextIdx]);
        }
      });
    });
  }

  // 6. Museum Bento Gallery Filter & #0D0D0D Studio Lightbox (<dialog>)
  const filterBtns = Array.from(document.querySelectorAll('.filter-tab-btn'));
  const galleryCards = Array.from(document.querySelectorAll('.bento-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });

      const filter = btn.getAttribute('data-filter');
      galleryCards.forEach((card) => {
        const match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.hidden = !match;
      });
    });
  });

  const lightboxDialog = document.getElementById('lightboxDialog');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxSub = document.getElementById('lightboxSub');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxFilmstrip = document.getElementById('lightboxFilmstrip');
  const lightboxStage = document.getElementById('lightboxStage');

  if (lightboxDialog && lightboxImg && galleryCards.length > 0) {
    attachLightDismissFallback(lightboxDialog);

    let activeIdx = 0;
    const getVisibleCards = () => galleryCards.filter((card) => !card.hidden);

    const buildFilmstrip = (visible) => {
      if (!lightboxFilmstrip) return;
      const frag = document.createDocumentFragment();
      visible.forEach((card, i) => {
        const img = card.querySelector('img');
        const title = card.querySelector('.bento-title')?.textContent || `Photo ${i + 1}`;
        const thumbBtn = document.createElement('button');
        thumbBtn.type = 'button';
        thumbBtn.className = 'filmstrip-thumb';
        thumbBtn.setAttribute('aria-label', `View ${title}`);
        thumbBtn.innerHTML = `<img src="${img?.getAttribute('src') || ''}" alt="" loading="lazy">`;
        thumbBtn.addEventListener('click', () => renderLightboxItem(i, false));
        frag.appendChild(thumbBtn);
      });
      lightboxFilmstrip.replaceChildren(frag);
    };

    const renderLightboxItem = (idx, rebuildFilmstrip = false) => {
      const visible = getVisibleCards();
      if (!visible.length) return;
      if (rebuildFilmstrip) buildFilmstrip(visible);

      activeIdx = ((idx % visible.length) + visible.length) % visible.length;
      const card = visible[activeIdx];
      const img = card.querySelector('img');
      const title = card.querySelector('.bento-title')?.textContent || 'Hotel Sarvika Mansarovar';
      const sub = card.querySelector('.bento-sub')?.textContent || 'Jaipur · Mansarovar';

      if (img) {
        lightboxImg.src = img.getAttribute('src') || '';
        lightboxImg.alt = img.getAttribute('alt') || title;
      }
      if (lightboxTitle) lightboxTitle.textContent = title;
      if (lightboxSub) lightboxSub.textContent = sub;
      if (lightboxCounter) {
        lightboxCounter.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(visible.length).padStart(2, '0')}`;
      }

      if (lightboxFilmstrip) {
        const thumbs = Array.from(lightboxFilmstrip.querySelectorAll('.filmstrip-thumb'));
        thumbs.forEach((t, i) => {
          if (i === activeIdx) {
            t.setAttribute('aria-current', 'true');
            t.scrollIntoView({ block: 'nearest', inline: 'center' });
          } else {
            t.removeAttribute('aria-current');
          }
        });
      }
    };

    galleryCards.forEach((card) => {
      card.addEventListener('click', () => {
        const visible = getVisibleCards();
        const idx = visible.indexOf(card);
        renderLightboxItem(idx >= 0 ? idx : 0, true);
        if (typeof lightboxDialog.showModal === 'function') {
          lightboxDialog.showModal();
        } else {
          lightboxDialog.setAttribute('open', '');
        }
      });
    });

    lightboxPrev?.addEventListener('click', () => renderLightboxItem(activeIdx - 1, false));
    lightboxNext?.addEventListener('click', () => renderLightboxItem(activeIdx + 1, false));

    lightboxDialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        renderLightboxItem(activeIdx - 1, false);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        renderLightboxItem(activeIdx + 1, false);
      }
    });

    if (lightboxStage) {
      let lbStartX = 0;
      let lbStartY = 0;
      lightboxStage.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches.length !== 1) return;
          lbStartX = e.touches[0].clientX;
          lbStartY = e.touches[0].clientY;
        },
        { passive: true }
      );
      lightboxStage.addEventListener(
        'touchend',
        (e) => {
          if (e.changedTouches.length !== 1) return;
          const dx = e.changedTouches[0].clientX - lbStartX;
          const dy = e.changedTouches[0].clientY - lbStartY;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            renderLightboxItem(activeIdx + (dx < 0 ? 1 : -1), false);
          }
        },
        { passive: true }
      );
    }
  }

  // 7. Restrained Architectural Scroll Reveal (0.6s, y: 12px -> 0, once)
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealTargets = document.querySelectorAll(
      '.section-header-split, .section-header-stack, .split-50, .split-12, .ledger-item, .bento-card, .studio-shell--inline, .accordion, .contact-split'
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
      { threshold: 0.15 }
    );

    revealTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        el.classList.add('reveal-pending');
        observer.observe(el);
      }
    });
  }
});
