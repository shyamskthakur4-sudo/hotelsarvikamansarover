/**
 * HOTEL SARVIKA MANSAROVAR - MAIN APPLICATION LOGIC
 * Hero Carousel, Booking Calculator, WhatsApp Generator, Lightbox & Interactions
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Header Scroll State
  const siteHeader = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      siteHeader?.classList.add('scrolled');
    } else {
      siteHeader?.classList.remove('scrolled');
    }
  }, { passive: true });

  // 2. Mobile Menu Toggle & Body Scroll Lock
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  if (menuToggle && navMenu) {
    const toggleMenu = (open) => {
      const state = typeof open === 'boolean' ? open : !navMenu.classList.contains('open');
      navMenu.classList.toggle('open', state);
      menuToggle.classList.toggle('open', state);
      menuToggle.setAttribute('aria-expanded', state);
      document.body.classList.toggle('menu-locked', state);
    };

    menuToggle.addEventListener('click', () => toggleMenu());

    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !menuToggle.contains(e.target) && navMenu.classList.contains('open')) {
        toggleMenu(false);
      }
    });

    navMenu.querySelectorAll('.nav-link, .nav-drawer-btn').forEach(link => {
      link.addEventListener('click', () => {
        toggleMenu(false);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        toggleMenu(false);
      }
    });
  }

  // 2B. Hero Image Carousel / Slider (Scroll-Snap + Crossfade + Autoplay + Touch/Swipe)
  const heroCarousel = document.querySelector('.hero-carousel');
  const heroTrack = document.getElementById('heroCarouselTrack');
  if (heroCarousel && heroTrack) {
    const slides = Array.from(heroTrack.querySelectorAll('.hero-slide'));
    const prevBtn = heroCarousel.querySelector('[data-direction="previous"]');
    const nextBtn = heroCarousel.querySelector('[data-direction="next"]');
    const markersContainer = heroCarousel.querySelector('.hero-carousel-dots');
    const statusRegion = document.getElementById('heroCarouselStatus');
    const heroWrapper = heroCarousel.closest('.hero-immersive-section') || heroCarousel;

    let currentIndex = 0;
    let settledIndex = 0;
    let pendingTargetIndex = null;
    let userInteracted = false;
    let autoplayTimer = null;
    let rafScrollTicking = false;
    let scrollDebounceTimer = null;

    // Build pagination dot buttons with >=24px hit targets
    const markerButtons = [];
    if (markersContainer) {
      markersContainer.innerHTML = '';
      slides.forEach((slide, idx) => {
        const dotBtn = document.createElement('button');
        dotBtn.type = 'button';
        dotBtn.className = 'hero-dot-btn';
        dotBtn.setAttribute('aria-label', slide.getAttribute('data-marker-name') || `Go to slide ${idx + 1} of ${slides.length}`);
        if (idx === 0) dotBtn.setAttribute('aria-current', 'true');
        dotBtn.addEventListener('click', () => {
          userInteracted = true;
          goToSlide(idx, true);
          resetAutoplay();
        });
        markersContainer.appendChild(dotBtn);
        markerButtons.push(dotBtn);
      });
    }

    function setActiveMarker(index) {
      markerButtons.forEach((btn, i) => {
        if (i === index) {
          btn.setAttribute('aria-current', 'true');
        } else {
          btn.removeAttribute('aria-current');
        }
      });
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === index);
      });
    }

    function getNearestSlideIndex() {
      const slideWidth = heroTrack.clientWidth || 1;
      return Math.max(0, Math.min(slides.length - 1, Math.round(heroTrack.scrollLeft / slideWidth)));
    }

    function goToSlide(index, smooth = !prefersReducedMotion) {
      const total = slides.length;
      if (!total) return;
      const wrapped = ((index % total) + total) % total;
      pendingTargetIndex = wrapped;
      currentIndex = wrapped;
      setActiveMarker(wrapped);

      const targetLeft = wrapped * heroTrack.clientWidth;
      heroTrack.scrollTo({
        left: targetLeft,
        behavior: smooth && !prefersReducedMotion ? 'smooth' : 'auto'
      });

      if (!smooth || prefersReducedMotion) {
        onScrollSettled(wrapped);
      }
    }

    function onScrollSettled(forcedIndex) {
      const idx = typeof forcedIndex === 'number' ? forcedIndex : getNearestSlideIndex();
      if (pendingTargetIndex !== null && idx !== pendingTargetIndex && Math.abs(heroTrack.scrollLeft - pendingTargetIndex * heroTrack.clientWidth) > 8) {
        return;
      }
      pendingTargetIndex = null;
      currentIndex = idx;
      setActiveMarker(idx);

      if (idx !== settledIndex) {
        settledIndex = idx;
        if (userInteracted && statusRegion) {
          statusRegion.textContent = `Slide ${idx + 1} of ${slides.length}`;
        }
      }
    }

    // Throttled live marker update while scrolling/swiping
    heroTrack.addEventListener('scroll', () => {
      if (pendingTargetIndex !== null) return;
      if (!rafScrollTicking) {
        rafScrollTicking = true;
        requestAnimationFrame(() => {
          const nearest = getNearestSlideIndex();
          if (nearest !== currentIndex) {
            currentIndex = nearest;
            setActiveMarker(nearest);
          }
          rafScrollTicking = false;
        });
      }

      if (!('onscrollend' in window)) {
        clearTimeout(scrollDebounceTimer);
        scrollDebounceTimer = setTimeout(() => {
          userInteracted = true;
          onScrollSettled();
        }, 120);
      }
    }, { passive: true });

    if ('onscrollend' in window) {
      heroTrack.addEventListener('scrollend', () => {
        onScrollSettled();
      });
    }

    prevBtn?.addEventListener('click', () => {
      userInteracted = true;
      const base = pendingTargetIndex !== null ? pendingTargetIndex : currentIndex;
      goToSlide(base - 1, true);
      resetAutoplay();
    });

    nextBtn?.addEventListener('click', () => {
      userInteracted = true;
      const base = pendingTargetIndex !== null ? pendingTargetIndex : currentIndex;
      goToSlide(base + 1, true);
      resetAutoplay();
    });

    // Touch-swipe fallback when swiping over hero text/scrim
    let touchStartX = 0;
    let touchStartY = 0;
    let touchMoved = false;

    heroWrapper.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchMoved = false;
      pauseAutoplay();
    }, { passive: true });

    heroWrapper.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1) return;
      touchMoved = true;
    }, { passive: true });

    heroWrapper.addEventListener('touchend', (e) => {
      if (touchMoved && e.changedTouches.length === 1) {
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        // Only act when gesture is clearly horizontal and did not start inside scroll track itself
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4 && e.target.closest('.hero-content-wrap')) {
          userInteracted = true;
          goToSlide(currentIndex + (dx < 0 ? 1 : -1), true);
        }
      }
      resetAutoplay();
    }, { passive: true });

    function startAutoplay() {
      if (prefersReducedMotion || autoplayTimer) return;
      autoplayTimer = setInterval(() => {
        if (document.hidden) return;
        userInteracted = false;
        const base = pendingTargetIndex !== null ? pendingTargetIndex : currentIndex;
        goToSlide(base + 1, true);
      }, 4500);
    }

    function pauseAutoplay() {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    function resetAutoplay() {
      pauseAutoplay();
      startAutoplay();
    }

    heroWrapper.addEventListener('pointerenter', pauseAutoplay);
    heroWrapper.addEventListener('pointerleave', startAutoplay);
    heroWrapper.addEventListener('focusin', pauseAutoplay);
    heroWrapper.addEventListener('focusout', (e) => {
      if (!heroWrapper.contains(e.relatedTarget)) {
        startAutoplay();
      }
    });

    window.addEventListener('resize', () => {
      heroTrack.scrollTo({ left: currentIndex * heroTrack.clientWidth, behavior: 'auto' });
    }, { passive: true });

    setActiveMarker(0);
    startAutoplay();
  }

  // 3. Default Dates for ALL Reservation Inputs (Timezone-safe Local YYYY-MM-DD for iOS Safari)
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
    const tomorrowStr = formatLocalDate(tomorrow);

    cinEl.min = todayStr;
    if (!cinEl.value || cinEl.value < todayStr) {
      cinEl.value = todayStr;
    }

    const cinDate = parseLocalDate(cinEl.value) || new Date(today);
    const minOutDate = new Date(cinDate);
    minOutDate.setDate(minOutDate.getDate() + 1);
    const minOutStr = formatLocalDate(minOutDate);

    coutEl.min = minOutStr;
    if (!coutEl.value || coutEl.value < minOutStr) {
      coutEl.value = minOutStr || tomorrowStr;
    }

    cinEl.addEventListener('change', () => {
      const selectedIn = parseLocalDate(cinEl.value);
      if (!selectedIn || selectedIn < today) {
        cinEl.value = todayStr;
      }
      const baseIn = parseLocalDate(cinEl.value) || new Date(today);
      const nextDay = new Date(baseIn);
      nextDay.setDate(nextDay.getDate() + 1);
      const nextDayStr = formatLocalDate(nextDay);

      coutEl.min = nextDayStr;
      const selectedOut = parseLocalDate(coutEl.value);
      if (!selectedOut || selectedOut <= baseIn) {
        coutEl.value = nextDayStr;
      }
      if (onUpdate) onUpdate();
    });

    coutEl.addEventListener('change', () => {
      const baseIn = parseLocalDate(cinEl.value) || new Date(today);
      const nextDay = new Date(baseIn);
      nextDay.setDate(nextDay.getDate() + 1);
      const nextDayStr = formatLocalDate(nextDay);
      const selectedOut = parseLocalDate(coutEl.value);
      if (!selectedOut || selectedOut <= baseIn) {
        coutEl.value = nextDayStr;
      }
      if (onUpdate) onUpdate();
    });
  }

  const resCheckin = document.getElementById('resCheckin');
  const resCheckout = document.getElementById('resCheckout');
  const formCheckin = document.getElementById('formCheckin');
  const formCheckout = document.getElementById('formCheckout');

  setupDatePair(resCheckin, resCheckout);
  setupDatePair(formCheckin, formCheckout, updateTariffEstimate);

  // 4. Tariff & GST Estimator Calculation (for #hotelBookingForm)
  function updateTariffEstimate() {
    const roomSelect = document.getElementById('formRoom') || document.getElementById('resRoom');
    const cinEl = formCheckin || resCheckin;
    const coutEl = formCheckout || resCheckout;
    const priceDisplay = document.getElementById('calculatedPrice');

    if (!roomSelect) return;

    const rate = parseInt(roomSelect.value, 10) || 1500;
    let nights = 1;

    if (cinEl && coutEl && cinEl.value && coutEl.value) {
      const d1 = parseLocalDate(cinEl.value);
      const d2 = parseLocalDate(coutEl.value);
      if (d1 && d2) {
        const diffTime = d2.getTime() - d1.getTime();
        nights = Math.max(1, Math.round(diffTime / (1000 * 60 * 60 * 24)));
      }
    }

    const subtotal = rate * nights;
    // GST Tier: Hotel rooms under ₹7,500/night are 12% GST
    const gstRate = 0.12;
    const gst = Math.round(subtotal * gstRate);
    const total = subtotal + gst;

    if (priceDisplay) {
      priceDisplay.innerHTML = `
        <span class="calc-total">₹${total.toLocaleString('en-IN')}</span>
        <span class="calc-sub">(${nights} ${nights > 1 ? 'nights' : 'night'} incl. 12% GST ₹${gst.toLocaleString('en-IN')})</span>
      `;
    }
  }

  const formRoomSelect = document.getElementById('formRoom');
  if (formRoomSelect) {
    formRoomSelect.addEventListener('change', updateTariffEstimate);
    updateTariffEstimate();
  }

  // 5. WhatsApp Direct Reservation Formatter
  window.sendWhatsAppBooking = function (e, source = 'auto') {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();

    const useFullForm = source === 'form' || (source === 'auto' && !document.getElementById('resRoom'));
    const roomSelect = useFullForm
      ? (document.getElementById('formRoom') || document.getElementById('resRoom'))
      : (document.getElementById('resRoom') || document.getElementById('formRoom'));
    const cinEl = useFullForm ? (formCheckin || resCheckin) : (resCheckin || formCheckin);
    const coutEl = useFullForm ? (formCheckout || resCheckout) : (resCheckout || formCheckout);
    const guestsEl = useFullForm
      ? (document.getElementById('formGuests') || document.getElementById('resGuests'))
      : (document.getElementById('resGuests') || document.getElementById('formGuests'));

    const checkin = (cinEl && cinEl.value) || formatLocalDate(today);
    const checkout = (coutEl && coutEl.value) || formatLocalDate(tomorrow);
    const guests = (guestsEl && guestsEl.value) || '2 Guests';
    const nameInput = useFullForm ? document.getElementById('formName') : null;
    const phoneInput = useFullForm ? document.getElementById('formPhone') : null;
    const notesInput = useFullForm ? document.getElementById('formNotes') : null;
    const guestName = nameInput ? nameInput.value.trim() : '';
    const guestPhone = phoneInput ? phoneInput.value.trim() : '';
    const guestNotes = notesInput ? notesInput.value.trim() : '';

    const roomText = roomSelect ? roomSelect.options[roomSelect.selectedIndex].text : 'Deluxe Room • ₹1,500 + 12% GST';
    const rate = roomSelect ? parseInt(roomSelect.value, 10) : 1500;

    let nights = 1;
    if (cinEl && coutEl && cinEl.value && coutEl.value) {
      const d1 = parseLocalDate(cinEl.value);
      const d2 = parseLocalDate(coutEl.value);
      if (d1 && d2) {
        nights = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));
      }
    }
    const subtotal = rate * nights;
    const gst = Math.round(subtotal * 0.12);
    const total = subtotal + gst;

    let message = `Namaste Hotel Sarvika Mansarovar,\n\nI would like to inquire about booking a room:`;
    if (guestName) message += `\n- *Guest Name*: ${guestName}`;
    if (guestPhone) message += `\n- *Phone*: ${guestPhone}`;
    message += `\n- *Room Category*: ${roomText}`;
    message += `\n- *Check-in*: ${checkin}`;
    message += `\n- *Check-out*: ${checkout} (${nights} night${nights > 1 ? 's' : ''})`;
    message += `\n- *Guests*: ${guests}`;
    message += `\n- *Estimated Tariff*: ₹${total.toLocaleString('en-IN')} (incl. 12% GST)`;
    if (guestNotes) message += `\n- *Special Requests*: ${guestNotes}`;
    message += `\n\nPlease confirm availability and payment details. Thank you!`;

    const encoded = encodeURIComponent(message);
    const waUrl = `https://wa.me/918769311980?text=${encoded}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  // Wire quick reservation bar submit
  const resBtn = document.getElementById('btnQuickBook');
  if (resBtn) {
    resBtn.addEventListener('click', (e) => window.sendWhatsAppBooking(e, 'quick'));
  }

  // 6. Interactive Filterable Gallery
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      galleryItems.forEach(item => {
        const category = item.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          item.style.display = '';
          item.style.opacity = '0';
          setTimeout(() => { item.style.opacity = '1'; }, 40);
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // 7. Lightbox Modal Functionality
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  if (lightboxModal && lightboxImg) {
    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        const caption = item.querySelector('h4')?.textContent || 'Hotel Sarvika Mansarovar';
        if (img) {
          lightboxImg.src = img.src;
          lightboxImg.alt = img.alt || caption;
          if (lightboxCaption) lightboxCaption.textContent = caption;
          lightboxModal.classList.add('active');
          document.body.style.overflow = 'hidden';
        }
      });
    });

    const closeLightbox = () => {
      lightboxModal.classList.remove('active');
      document.body.style.overflow = '';
    };

    lightboxClose?.addEventListener('click', closeLightbox);
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightboxModal.classList.contains('active')) {
        closeLightbox();
      }
    });
  }

  // 8. Contact & Booking Form Submission
  const bookingForm = document.getElementById('hotelBookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const submitBtn = bookingForm.querySelector('button[type="submit"]');
      submitBtn.innerHTML = `<span>Processing Request...</span>`;
      submitBtn.disabled = true;

      setTimeout(() => {
        window.sendWhatsAppBooking(null, 'form');

        bookingForm.innerHTML = `
          <div style="text-align: center; padding: 40px 20px;">
            <div style="width: 60px; height: 60px; border-radius: 50%; background: #e8f5e9; color: #2e7d32; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; font-size: 28px;">✓</div>
            <h3 style="font-family: var(--font-serif); font-size: 1.6rem; color: var(--text-primary); margin-bottom: 12px;">Reservation Request Sent!</h3>
            <p style="color: var(--text-secondary); max-width: 440px; margin: 0 auto 24px; font-size: 0.95rem;">
              Our front desk manager has received your reservation details and will contact you via WhatsApp / Call (+91 8769311980) within minutes to confirm your room.
            </p>
            <div style="background: var(--bg-sand); padding: 16px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); display: inline-block; font-size: 0.85rem; color: var(--text-muted);">
              GST Invoice Reference: <strong>08AVIPY2486M1ZL</strong>
            </div>
          </div>
        `;
      }, 600);
    });
  }

  // 9. Interactive Room Photo Thumbnail Switcher
  document.querySelectorAll('.suite-image-side').forEach(suiteImgSide => {
    const mainImg = suiteImgSide.querySelector('img:not(.room-thumb-btn img)');
    const thumbBtns = suiteImgSide.querySelectorAll('.room-thumb-btn');

    thumbBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const newSrc = btn.getAttribute('data-img-src');
        const newAlt = btn.getAttribute('data-img-alt');
        if (mainImg && newSrc && mainImg.getAttribute('src') !== newSrc) {
          mainImg.style.transition = 'opacity 0.18s ease';
          mainImg.style.opacity = '0.3';
          setTimeout(() => {
            mainImg.src = newSrc;
            if (newAlt) mainImg.alt = newAlt;
            mainImg.style.opacity = '1';
          }, 160);
          thumbBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
        }
      });
    });
  });

  // 10. Interactive Parmpara Dining Showcase Switcher
  const diningMainPhoto = document.getElementById('diningMainPhoto');
  const diningPhotoTag = document.getElementById('diningPhotoTag');
  const diningPhotoTitle = document.getElementById('diningPhotoTitle');
  const diningThumbRow = document.getElementById('diningThumbRow');

  if (diningMainPhoto && diningThumbRow) {
    const pills = diningThumbRow.querySelectorAll('.dining-thumb-pill');
    pills.forEach(pill => {
      pill.addEventListener('click', (e) => {
        e.preventDefault();
        const src = pill.getAttribute('data-img-src');
        const tag = pill.getAttribute('data-tag');
        const title = pill.getAttribute('data-title');
        if (src && diningMainPhoto.getAttribute('src') !== src) {
          diningMainPhoto.style.transition = 'opacity 0.18s ease';
          diningMainPhoto.style.opacity = '0.3';
          setTimeout(() => {
            diningMainPhoto.src = src;
            if (diningPhotoTag && tag) diningPhotoTag.innerHTML = tag;
            if (diningPhotoTitle && title) diningPhotoTitle.innerHTML = title;
            diningMainPhoto.style.opacity = '1';
          }, 160);
          pills.forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
        }
      });
    });
  }

});

