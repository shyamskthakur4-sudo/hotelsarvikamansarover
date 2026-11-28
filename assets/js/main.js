/**
 * HOTEL SARVIKA MANSAROVAR — INTERACTIVE ENGINE
 * Sticky Frosted Header, Full-Screen Navy Drawer, Hero Carousel with Pause Control,
 * Safari-Safe Date Reservation Engine, Mobile Comparison Tabs & Native <dialog> Lightbox
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Scroll-Triggered Header Chrome (>16px -> Floating Frosted Glass Capsule)
  const siteHeader = document.querySelector('.site-header');
  const syncHeaderScroll = () => {
    if (!siteHeader) return;
    siteHeader.classList.toggle('scrolled', window.scrollY > 16);
  };
  syncHeaderScroll();
  window.addEventListener('scroll', syncHeaderScroll, { passive: true });

  // 2. Full-Screen Deep Navy Mobile Drawer
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');

  if (menuToggle && mobileDrawer) {
    const setDrawerState = (open) => {
      mobileDrawer.classList.toggle('is-open', open);
      mobileDrawer.setAttribute('aria-hidden', String(!open));
      menuToggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('drawer-open', open);
      if (open && drawerClose) {
        drawerClose.focus();
      } else if (!open) {
        menuToggle.focus();
      }
    };

    menuToggle.addEventListener('click', () => {
      const nextState = !mobileDrawer.classList.contains('is-open');
      setDrawerState(nextState);
    });

    drawerClose?.addEventListener('click', () => setDrawerState(false));

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerState(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerState(false);
      }
    });
  }

  // 3. Hero Image Carousel (5s Auto-Advance + Pause Control + Champagne Progress Indicators)
  const heroCarousel = document.querySelector('.hero-carousel');
  const heroTrack = document.getElementById('heroCarouselTrack');
  if (heroCarousel && heroTrack) {
    const slides = Array.from(heroTrack.querySelectorAll('.hero-slide'));
    const prevBtn = document.querySelector('.hero-arrow-btn[data-direction="previous"]');
    const nextBtn = document.querySelector('.hero-arrow-btn[data-direction="next"]');
    const pauseBtn = document.getElementById('heroPauseBtn');
    const indicatorsContainer = document.querySelector('.hero-progress-indicators');
    const statusRegion = document.getElementById('heroCarouselStatus');
    const heroWrapper = document.querySelector('.hero-section') || heroCarousel;

    let currentIndex = 0;
    let settledIndex = 0;
    let pendingTarget = null;
    let userPaused = prefersReducedMotion;
    let userInteracted = false;
    let autoplayTimer = null;
    let rafTicking = false;
    let scrollDebounce = null;

    const indicatorBtns = [];
    if (indicatorsContainer) {
      indicatorsContainer.innerHTML = '';
      slides.forEach((slide, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hero-indicator-btn';
        btn.setAttribute('aria-label', slide.getAttribute('data-marker-name') || `Slide ${idx + 1}`);
        if (idx === 0) btn.setAttribute('aria-current', 'true');
        btn.innerHTML = '<span class="hero-indicator-bar" aria-hidden="true"></span>';
        btn.addEventListener('click', () => {
          userInteracted = true;
          goToSlide(idx, true);
          resetAutoplay();
        });
        indicatorsContainer.appendChild(btn);
        indicatorBtns.push(btn);
      });
    }

    function setActiveMarker(idx) {
      indicatorBtns.forEach((btn, i) => {
        if (i === idx) btn.setAttribute('aria-current', 'true');
        else btn.removeAttribute('aria-current');
      });
    }

    function getNearestIndex() {
      const w = heroTrack.clientWidth || 1;
      return Math.max(0, Math.min(slides.length - 1, Math.round(heroTrack.scrollLeft / w)));
    }

    function goToSlide(idx, smooth = !prefersReducedMotion) {
      const total = slides.length;
      if (!total) return;
      const wrapped = ((idx % total) + total) % total;
      pendingTarget = wrapped;
      currentIndex = wrapped;
      setActiveMarker(wrapped);

      heroTrack.scrollTo({
        left: wrapped * heroTrack.clientWidth,
        behavior: smooth && !prefersReducedMotion ? 'smooth' : 'auto'
      });

      if (!smooth || prefersReducedMotion) {
        onSettled(wrapped);
      }
    }

    function onSettled(forcedIdx) {
      const idx = typeof forcedIdx === 'number' ? forcedIdx : getNearestIndex();
      if (
        pendingTarget !== null &&
        idx !== pendingTarget &&
        Math.abs(heroTrack.scrollLeft - pendingTarget * heroTrack.clientWidth) > 8
      ) {
        return;
      }
      pendingTarget = null;
      currentIndex = idx;
      setActiveMarker(idx);
      if (idx !== settledIndex) {
        settledIndex = idx;
        if (userInteracted && statusRegion) {
          statusRegion.textContent = `Slide ${idx + 1} of ${slides.length}`;
        }
      }
    }

    heroTrack.addEventListener(
      'scroll',
      () => {
        if (pendingTarget !== null) return;
        if (!rafTicking) {
          rafTicking = true;
          requestAnimationFrame(() => {
            const nearest = getNearestIndex();
            if (nearest !== currentIndex) {
              currentIndex = nearest;
              setActiveMarker(nearest);
            }
            rafTicking = false;
          });
        }
        if (!('onscrollend' in window)) {
          clearTimeout(scrollDebounce);
          scrollDebounce = setTimeout(() => {
            userInteracted = true;
            onSettled();
          }, 120);
        }
      },
      { passive: true }
    );

    if ('onscrollend' in window) {
      heroTrack.addEventListener('scrollend', () => onSettled());
    }

    prevBtn?.addEventListener('click', () => {
      userInteracted = true;
      const base = pendingTarget !== null ? pendingTarget : currentIndex;
      goToSlide(base - 1, true);
      resetAutoplay();
    });

    nextBtn?.addEventListener('click', () => {
      userInteracted = true;
      const base = pendingTarget !== null ? pendingTarget : currentIndex;
      goToSlide(base + 1, true);
      resetAutoplay();
    });

    // Touch-swipe forwarding across hero text area
    let touchStartX = 0;
    let touchStartY = 0;
    let touchMoved = false;

    heroWrapper.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchMoved = false;
        stopAutoplay();
      },
      { passive: true }
    );

    heroWrapper.addEventListener(
      'touchmove',
      () => {
        touchMoved = true;
      },
      { passive: true }
    );

    heroWrapper.addEventListener(
      'touchend',
      (e) => {
        if (touchMoved && e.changedTouches.length === 1) {
          const dx = e.changedTouches[0].clientX - touchStartX;
          const dy = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4 && e.target.closest('.hero-foreground')) {
            userInteracted = true;
            goToSlide(currentIndex + (dx < 0 ? 1 : -1), true);
          }
        }
        resetAutoplay();
      },
      { passive: true }
    );

    function startAutoplay() {
      if (userPaused || prefersReducedMotion || autoplayTimer) return;
      autoplayTimer = setInterval(() => {
        if (document.hidden) return;
        userInteracted = false;
        const base = pendingTarget !== null ? pendingTarget : currentIndex;
        goToSlide(base + 1, true);
      }, 5000);
    }

    function stopAutoplay() {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    function resetAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    const syncPauseButton = () => {
      if (!pauseBtn) return;
      pauseBtn.setAttribute('aria-label', userPaused ? 'Play property slideshow' : 'Pause property slideshow');
      pauseBtn.innerHTML = userPaused
        ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>'
        : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>';
    };

    pauseBtn?.addEventListener('click', () => {
      userPaused = !userPaused;
      syncPauseButton();
      if (userPaused) stopAutoplay();
      else startAutoplay();
    });

    heroWrapper.addEventListener('pointerenter', stopAutoplay);
    heroWrapper.addEventListener('pointerleave', startAutoplay);
    heroWrapper.addEventListener('focusin', stopAutoplay);
    heroWrapper.addEventListener('focusout', (e) => {
      if (!heroWrapper.contains(e.relatedTarget)) startAutoplay();
    });

    window.addEventListener(
      'resize',
      () => {
        heroTrack.scrollTo({ left: currentIndex * heroTrack.clientWidth, behavior: 'auto' });
      },
      { passive: true }
    );

    syncPauseButton();
    setActiveMarker(0);
    startAutoplay();
  }

  // 4. Local-Timezone Date Reservation Setup (iOS Safari Safe)
  const formatLocalDate = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  function parseLocalDate(str) {
    if (!str) return null;
    const parts = str.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function setupDatePair(cinEl, coutEl, onUpdate) {
    if (!cinEl || !coutEl) return;

    const todayStr = formatLocalDate(today);
    cinEl.min = todayStr;
    if (!cinEl.value || cinEl.value < todayStr) cinEl.value = todayStr;

    const cinDate = parseLocalDate(cinEl.value) || new Date(today);
    const minOutDate = new Date(cinDate);
    minOutDate.setDate(minOutDate.getDate() + 1);
    const minOutStr = formatLocalDate(minOutDate);

    coutEl.min = minOutStr;
    if (!coutEl.value || coutEl.value < minOutStr) coutEl.value = minOutStr;

    cinEl.addEventListener('change', () => {
      const selIn = parseLocalDate(cinEl.value);
      if (!selIn || selIn < today) cinEl.value = todayStr;
      const baseIn = parseLocalDate(cinEl.value) || new Date(today);
      const nextDay = new Date(baseIn);
      nextDay.setDate(nextDay.getDate() + 1);
      const nextStr = formatLocalDate(nextDay);
      coutEl.min = nextStr;
      const selOut = parseLocalDate(coutEl.value);
      if (!selOut || selOut <= baseIn) coutEl.value = nextStr;
      if (onUpdate) onUpdate();
    });

    coutEl.addEventListener('change', () => {
      const baseIn = parseLocalDate(cinEl.value) || new Date(today);
      const nextDay = new Date(baseIn);
      nextDay.setDate(nextDay.getDate() + 1);
      const selOut = parseLocalDate(coutEl.value);
      if (!selOut || selOut <= baseIn) coutEl.value = formatLocalDate(nextDay);
      if (onUpdate) onUpdate();
    });
  }

  const resCheckin = document.getElementById('resCheckin');
  const resCheckout = document.getElementById('resCheckout');
  const formCheckin = document.getElementById('formCheckin');
  const formCheckout = document.getElementById('formCheckout');

  setupDatePair(resCheckin, resCheckout);
  setupDatePair(formCheckin, formCheckout, updateTariffEstimate);

  function updateTariffEstimate() {
    const roomSelect = document.getElementById('formRoom');
    const priceDisplay = document.getElementById('calculatedPrice');
    if (!roomSelect || !priceDisplay) return;

    const rate = parseInt(roomSelect.value, 10) || 1500;
    let nights = 1;
    if (formCheckin && formCheckout && formCheckin.value && formCheckout.value) {
      const d1 = parseLocalDate(formCheckin.value);
      const d2 = parseLocalDate(formCheckout.value);
      if (d1 && d2) {
        nights = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / 86400000));
      }
    }

    const subtotal = rate * nights;
    const gst = Math.round(subtotal * 0.12);
    const total = subtotal + gst;

    priceDisplay.innerHTML = `
      <span class="calc-total">₹${total.toLocaleString('en-IN')}</span>
      <span class="calc-sub">(${nights} ${nights > 1 ? 'nights' : 'night'} inclusive of 12% GST ₹${gst.toLocaleString('en-IN')})</span>
    `;
  }

  const formRoomSelect = document.getElementById('formRoom');
  if (formRoomSelect) {
    formRoomSelect.addEventListener('change', updateTariffEstimate);
    updateTariffEstimate();
  }

  // 5. WhatsApp Reservation Submission (Quick Dock & Full Inquiry Form)
  window.sendWhatsAppBooking = function (e, source = 'auto') {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();

    const useFullForm = source === 'form' || (source === 'auto' && !document.getElementById('resRoom'));
    const roomSelect = useFullForm
      ? document.getElementById('formRoom') || document.getElementById('resRoom')
      : document.getElementById('resRoom') || document.getElementById('formRoom');
    const cinEl = useFullForm ? formCheckin || resCheckin : resCheckin || formCheckin;
    const coutEl = useFullForm ? formCheckout || resCheckout : resCheckout || formCheckout;
    const guestsEl = useFullForm
      ? document.getElementById('formGuests') || document.getElementById('resGuests')
      : document.getElementById('resGuests') || document.getElementById('formGuests');

    const checkin = (cinEl && cinEl.value) || formatLocalDate(today);
    const checkout = (coutEl && coutEl.value) || formatLocalDate(tomorrow);
    const guests = (guestsEl && guestsEl.value) || '2 Guests';
    const guestName = useFullForm ? (document.getElementById('formName')?.value.trim() || '') : '';
    const guestPhone = useFullForm ? (document.getElementById('formPhone')?.value.trim() || '') : '';
    const guestNotes = useFullForm ? (document.getElementById('formNotes')?.value.trim() || '') : '';

    const roomText = roomSelect
      ? roomSelect.options[roomSelect.selectedIndex].text
      : 'Deluxe Room • ₹1,500 + 12% GST';
    const rate = roomSelect ? parseInt(roomSelect.value, 10) : 1500;

    let nights = 1;
    if (cinEl && coutEl && cinEl.value && coutEl.value) {
      const d1 = parseLocalDate(cinEl.value);
      const d2 = parseLocalDate(coutEl.value);
      if (d1 && d2) nights = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / 86400000));
    }

    const subtotal = rate * nights;
    const gst = Math.round(subtotal * 0.12);
    const total = subtotal + gst;

    let message = `Namaste Hotel Sarvika Mansarovar,\n\nI would like to check room availability:`;
    if (guestName) message += `\n- Guest Name: ${guestName}`;
    if (guestPhone) message += `\n- Phone: ${guestPhone}`;
    message += `\n- Room Category: ${roomText}`;
    message += `\n- Check-In: ${checkin}`;
    message += `\n- Check-Out: ${checkout} (${nights} ${nights > 1 ? 'nights' : 'night'})`;
    message += `\n- Guests: ${guests}`;
    message += `\n- Estimated Tariff: ₹${total.toLocaleString('en-IN')} (incl. 12% GST)`;
    if (guestNotes) message += `\n- Special Requests: ${guestNotes}`;
    message += `\n\nKindly share confirmation details.`;

    const waUrl = `https://wa.me/918769311980?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  document.getElementById('btnQuickBook')?.addEventListener('click', (e) => {
    window.sendWhatsAppBooking(e, 'quick');
  });

  const bookingForm = document.getElementById('hotelBookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = bookingForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.textContent = 'Preparing Reservation...';
        submitBtn.disabled = true;
      }

      setTimeout(() => {
        window.sendWhatsAppBooking(null, 'form');
        bookingForm.innerHTML = `
          <div style="text-align: center; padding: 36px 16px;">
            <span class="section-kicker">Inquiry Dispatched</span>
            <h3 class="heading-subsection" style="margin-bottom: 12px;">Reservation Request Sent</h3>
            <p class="body-copy" style="margin: 0 auto 20px;">
              Our front desk desk team (+91 8769311980) will confirm your reservation via WhatsApp or phone within minutes.
            </p>
            <div style="font-size: 0.85rem; color: var(--ink-muted); border-top: 1px solid var(--hairline-light); padding-top: 14px; display: inline-block;">
              Verified GSTIN: 08AVIPY2486M1ZL
            </div>
          </div>
        `;
      }, 450);
    });
  }

  // 6. Gallery Category Filter Bar
  const filterBtns = Array.from(document.querySelectorAll('.filter-tab-btn'));
  const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });

      const filter = btn.getAttribute('data-filter');
      galleryCards.forEach((card) => {
        const match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.hidden = !match;
      });
    });
  });

  // 7. Native <dialog> Full-Screen Deep Navy Lightbox with Prev/Next & Pointer Light-Dismiss
  const lightboxDialog = document.getElementById('lightboxDialog');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  if (lightboxDialog && lightboxImg && galleryCards.length > 0) {
    let activeGalleryIdx = 0;

    const getVisibleCards = () => galleryCards.filter((card) => !card.hidden);

    const renderLightboxItem = (visibleIdx) => {
      const visible = getVisibleCards();
      if (!visible.length) return;
      activeGalleryIdx = ((visibleIdx % visible.length) + visible.length) % visible.length;
      const card = visible[activeGalleryIdx];
      const img = card.querySelector('img');
      const title = card.querySelector('h4')?.textContent || 'Hotel Sarvika Mansarovar';
      if (img) {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt || title;
      }
      if (lightboxTitle) lightboxTitle.textContent = title;
      if (lightboxCounter) {
        lightboxCounter.textContent = `${String(activeGalleryIdx + 1).padStart(2, '0')} / ${String(visible.length).padStart(2, '0')}`;
      }
    };

    galleryCards.forEach((card) => {
      card.addEventListener('click', () => {
        const visible = getVisibleCards();
        const idx = visible.indexOf(card);
        renderLightboxItem(idx >= 0 ? idx : 0);
        if (typeof lightboxDialog.showModal === 'function') {
          lightboxDialog.showModal();
        } else {
          lightboxDialog.setAttribute('open', '');
        }
      });
    });

    lightboxPrev?.addEventListener('click', () => renderLightboxItem(activeGalleryIdx - 1));
    lightboxNext?.addEventListener('click', () => renderLightboxItem(activeGalleryIdx + 1));

    // Keyboard Left/Right navigation while dialog is open
    lightboxDialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        renderLightboxItem(activeGalleryIdx - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        renderLightboxItem(activeGalleryIdx + 1);
      }
    });

    // Pointerdown + pointerup outside dialog box fallback for Safari (<dialog closedby="any">)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e) => {
        const r = lightboxDialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      lightboxDialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e);
      });
      lightboxDialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e)) lightboxDialog.close();
      });
    }
  }

  // 8. Room Angle Thumbnail Switchers (Architectural Split Showcases)
  document.querySelectorAll('.col-media-7').forEach((mediaCol) => {
    const mainImg = mediaCol.querySelector('.photo-frame-43 img');
    const thumbBtns = mediaCol.querySelectorAll('.angle-thumb-btn');
    thumbBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-img-src');
        const alt = btn.getAttribute('data-img-alt');
        if (!mainImg || !src || mainImg.getAttribute('src') === src) return;
        thumbBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        mainImg.style.opacity = '0.35';
        setTimeout(() => {
          mainImg.src = src;
          if (alt) mainImg.alt = alt;
          mainImg.style.opacity = '1';
        }, 160);
      });
    });
  });

  // 9. Parmpara Dining Showcase Switcher
  const diningMainPhoto = document.getElementById('diningMainPhoto');
  const diningThumbRow = document.getElementById('diningThumbRow');
  if (diningMainPhoto && diningThumbRow) {
    const btns = diningThumbRow.querySelectorAll('.dining-switch-btn');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-img-src');
        const alt = btn.getAttribute('data-img-alt');
        if (!src || diningMainPhoto.getAttribute('src') === src) return;
        btns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        diningMainPhoto.style.opacity = '0.35';
        setTimeout(() => {
          diningMainPhoto.src = src;
          if (alt) diningMainPhoto.alt = alt;
          diningMainPhoto.style.opacity = '1';
        }, 160);
      });
    });
  }

  // 10. Mobile Segmented Comparison Tabs (/rooms < 768px)
  const compareTabs = Array.from(document.querySelectorAll('.compare-tab-btn'));
  const comparePanels = Array.from(document.querySelectorAll('.compare-tabpanel'));
  if (compareTabs.length > 0 && comparePanels.length > 0) {
    const activateTab = (tab) => {
      compareTabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.toggleAttribute('focusgroupstart', selected);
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
});
