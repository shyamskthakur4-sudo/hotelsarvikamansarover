/**
 * HOTEL SARVIKA MANSAROVAR — UNIFIED BOOKING STUDIO
 * Zero-dependency custom range calendar, visual suite selector, tactile steppers,
 * live tabular-nums 12% GST ledger, SRV-2026-XXXX confirmation & Slide-Over Drawer.
 */
(function () {
  'use strict';

  const SUITES = {
    '1500': {
      id: '1500',
      name: 'Deluxe Room',
      rate: 1500,
      spec: 'Queen Bed · Split AC · Smart TV',
      img: 'assets/images/web/DSC00368.jpg',
      alt: 'Deluxe Room with queen bed at Hotel Sarvika Mansarovar'
    },
    '2000': {
      id: '2000',
      name: 'Signature Premium',
      rate: 2000,
      spec: 'King Pillowtop · Study Desk · Vanity',
      img: 'assets/images/web/DSC00281.jpg',
      alt: 'Signature Premium suite with king bed at Hotel Sarvika Mansarovar'
    }
  };

  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WEEKDAYS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const WHATSAPP_SVG =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.03 2a9.97 9.97 0 0 0-8.49 15.23L2 22l4.91-1.29A9.97 9.97 0 1 0 12.03 2Zm5.82 14.09c-.25.7-1.45 1.34-2 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.38-5.15-4.58-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.27-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.53.25.61.85 2.09.92 2.24.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.17-.32.39-.45.52-.15.15-.3.31-.13.61.17.3.78 1.29 1.67 2.08 1.15 1.03 2.12 1.35 2.42 1.5.3.15.48.12.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.13.08.74-.17 1.44Z"/></svg>';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const maxDate = new Date(today.getFullYear(), today.getMonth() + 18, 1);

  function toISO(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function fromISO(str) {
    if (!str) return null;
    const parts = str.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function formatDisplayDate(d) {
    if (!d) return 'Select date';
    return `${String(d.getDate()).padStart(2, '0')} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
  }

  function formatShortDate(d) {
    if (!d) return 'Select';
    return `${String(d.getDate()).padStart(2, '0')} ${MONTHS_SHORT[d.getMonth()]}`;
  }

  function formatINR(num) {
    return `₹${num.toLocaleString('en-IN')}`;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const state = {
    checkIn: new Date(today),
    checkOut: new Date(tomorrow),
    selectingEnd: false,
    viewYear: today.getFullYear(),
    viewMonth: today.getMonth(),
    suiteId: '1500',
    rooms: 1,
    adults: 2,
    guestName: '',
    guestPhone: '',
    guestNotes: '',
    confirmationRef: null
  };

  const instances = [];

  function getNightCount() {
    if (!state.checkIn || !state.checkOut) return 1;
    const diff = Math.round((state.checkOut.getTime() - state.checkIn.getTime()) / 86400000);
    return Math.max(1, diff);
  }

  function getTotals() {
    const suite = SUITES[state.suiteId] || SUITES['1500'];
    const nights = getNightCount();
    const subtotal = suite.rate * nights * state.rooms;
    const gst = Math.round(subtotal * 0.12);
    const total = subtotal + gst;
    return { suite, nights, subtotal, gst, total };
  }

  function generateRef() {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `SRV-2026-${num}`;
  }

  function buildWhatsAppUrl(refId) {
    const { suite, nights, total } = getTotals();
    const cin = toISO(state.checkIn);
    const cout = state.checkOut ? toISO(state.checkOut) : toISO(tomorrow);
    const lines = [
      'Namaste Hotel Sarvika Mansarovar,',
      '',
      'Please confirm my direct reservation:',
      refId ? `- Reference: ${refId}` : null,
      state.guestName ? `- Guest Name: ${state.guestName}` : null,
      state.guestPhone ? `- Phone: ${state.guestPhone}` : null,
      `- Suite: ${suite.name} (${formatINR(suite.rate)} + 12% GST/night)`,
      `- Check-In: ${cin}`,
      `- Check-Out: ${cout} (${nights} ${nights === 1 ? 'night' : 'nights'})`,
      `- Rooms & Guests: ${state.rooms} ${state.rooms === 1 ? 'Room' : 'Rooms'}, ${state.adults} ${state.adults === 1 ? 'Adult' : 'Adults'}`,
      `- Total Payable: ${formatINR(total)} (incl. 12% GST)`,
      state.guestNotes ? `- Notes / GSTIN: ${state.guestNotes}` : null,
      '',
      'Kindly share confirmation.'
    ].filter((line) => line !== null);

    return `https://wa.me/918769311980?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function syncHeroBar() {
    const heroCheckin = document.getElementById('heroCheckinVal');
    const heroCheckout = document.getElementById('heroCheckoutVal');
    const heroSuite = document.getElementById('heroSuiteVal');
    if (heroCheckin) heroCheckin.textContent = formatDisplayDate(state.checkIn);
    if (heroCheckout) {
      heroCheckout.textContent = state.checkOut ? formatDisplayDate(state.checkOut) : 'Select check-out';
    }
    if (heroSuite) {
      const { suite } = getTotals();
      heroSuite.textContent = `${suite.name} · ${state.rooms} ${state.rooms === 1 ? 'Rm' : 'Rms'}, ${state.adults} ${state.adults === 1 ? 'Guest' : 'Guests'}`;
    }
  }

  function syncAllInstances(sourceInstance) {
    syncHeroBar();
    instances.forEach((inst) => inst.syncFromState(inst === sourceInstance));
  }

  // Accessible :user-invalid / aria-invalid helper
  function syncInputAria(input, showNotice) {
    if (!input) return;
    const errId = input.dataset.error;
    const isInvalid = !input.validity.valid;
    const shouldFlag = showNotice && isInvalid;

    input.classList.toggle('user-invalid-fallback', shouldFlag);
    input.setAttribute('aria-invalid', shouldFlag ? 'true' : 'false');

    if (errId) {
      const ids = (input.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errId);
      if (shouldFlag) ids.push(errId);
      if (ids.length) input.setAttribute('aria-describedby', ids.join(' '));
      else input.removeAttribute('aria-describedby');
    }
  }

  function createStudio(rootEl, mode) {
    const uid = mode === 'drawer' ? 'drawer' : `inline-${instances.length + 1}`;
    const isInline = mode === 'inline';

    rootEl.innerHTML = `
      <div class="studio-shell ${isInline ? 'studio-shell--inline' : ''}">
        <form class="studio-form" id="${uid}-form" novalidate>
          <div class="studio-inline-grid">
            <div class="studio-col-left">
              <div class="studio-block">
                <span class="studio-step-label">01 / Select Stay Dates</span>
                <div class="cal-summary-strip">
                  <div class="cal-summary-cell">
                    <span class="cal-summary-k">Check-In</span>
                    <span class="cal-summary-v tabular-nums" data-role="cin-val"></span>
                  </div>
                  <div class="cal-summary-cell">
                    <span class="cal-summary-k">Check-Out</span>
                    <span class="cal-summary-v tabular-nums" data-role="cout-val"></span>
                  </div>
                  <span class="cal-nights-badge tabular-nums" data-role="nights-badge"></span>
                </div>

                <div class="cal-header">
                  <button type="button" class="cal-nav-btn" data-role="prev-month" aria-label="Previous month">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
                  </button>
                  <div class="cal-month-title tabular-nums" data-role="month-title" aria-live="polite"></div>
                  <button type="button" class="cal-nav-btn" data-role="next-month" aria-label="Next month">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
                  </button>
                </div>

                <div class="cal-weekdays" aria-hidden="true">
                  ${WEEKDAYS_SHORT.map((w) => `<span class="cal-weekday">${w}</span>`).join('')}
                </div>
                <div class="cal-days-grid" data-role="cal-grid" role="group" aria-label="Stay date calendar"></div>
                <p class="cal-hint-row" data-role="cal-hint" role="status" aria-live="polite"></p>
              </div>
            </div>

            <div class="studio-col-right">
              <div class="studio-block">
                <fieldset class="studio-fieldset">
                  <legend class="studio-step-label">02 / Select Suite</legend>
                  <div class="suite-cards-grid">
                    ${Object.values(SUITES)
                      .map(
                        (s) => `
                      <div>
                        <input
                          type="radio"
                          class="suite-radio-input visually-hidden"
                          id="${uid}-suite-${s.id}"
                          name="${uid}-suite"
                          value="${s.id}"
                        >
                        <label for="${uid}-suite-${s.id}" class="suite-radio-label">
                          <img src="${s.img}" alt="${s.alt}" class="suite-thumb" width="76" height="58" loading="lazy">
                          <div>
                            <span class="suite-card-title">${s.name}</span>
                            <span class="suite-card-spec">${s.spec}</span>
                          </div>
                          <div class="suite-card-price tabular-nums">
                            ${formatINR(s.rate)}
                            <span>+ 12% GST</span>
                          </div>
                        </label>
                      </div>
                    `
                      )
                      .join('')}
                  </div>
                </fieldset>
              </div>

              <div class="studio-block">
                <span class="studio-step-label">03 / Rooms &amp; Guests</span>
                <div class="steppers-row">
                  <div class="stepper-box">
                    <span class="stepper-label">Rooms</span>
                    <div class="stepper-controls">
                      <button type="button" class="stepper-btn" data-role="rooms-dec" aria-label="Decrease rooms">&minus;</button>
                      <span class="stepper-count tabular-nums" data-role="rooms-val">1</span>
                      <button type="button" class="stepper-btn" data-role="rooms-inc" aria-label="Increase rooms">+</button>
                    </div>
                  </div>
                  <div class="stepper-box">
                    <span class="stepper-label">Adults</span>
                    <div class="stepper-controls">
                      <button type="button" class="stepper-btn" data-role="adults-dec" aria-label="Decrease adults">&minus;</button>
                      <span class="stepper-count tabular-nums" data-role="adults-val">2</span>
                      <button type="button" class="stepper-btn" data-role="adults-inc" aria-label="Increase adults">+</button>
                    </div>
                  </div>
                </div>
                <p class="cal-hint-row">Max 2 registered adults per room · Check-in 12:00 PM / Out 11:00 AM</p>
              </div>

              <div class="studio-block">
                <span class="studio-step-label">04 / Guest Details</span>
                <div class="studio-fields-grid">
                  <div class="field-group">
                    <label class="field-label" for="${uid}-name">Full Name <span aria-hidden="true">*</span></label>
                    <input
                      type="text"
                      id="${uid}-name"
                      name="full_name"
                      autocomplete="name"
                      class="field-input"
                      placeholder="e.g. Vikramaditya Singh"
                      minlength="2"
                      required
                      data-error="${uid}-name-err"
                      aria-invalid="false"
                    >
                    <span id="${uid}-name-err" class="field-error">Please enter the primary guest's full name.</span>
                  </div>

                  <div class="field-group">
                    <label class="field-label" for="${uid}-phone">Phone / WhatsApp <span aria-hidden="true">*</span></label>
                    <input
                      type="tel"
                      id="${uid}-phone"
                      name="phone"
                      autocomplete="tel"
                      inputmode="tel"
                      class="field-input"
                      placeholder="e.g. +91 98765 43210"
                      pattern="[0-9+\\-\\s()]{8,18}"
                      required
                      data-error="${uid}-phone-err"
                      aria-invalid="false"
                    >
                    <span id="${uid}-phone-err" class="field-error">Enter a valid 10-digit mobile or WhatsApp number.</span>
                  </div>

                  <div class="field-group field-group--full">
                    <label class="field-label" for="${uid}-notes">Notes / Corporate GSTIN (Optional)</label>
                    <textarea
                      id="${uid}-notes"
                      name="notes"
                      class="field-textarea"
                      rows="2"
                      placeholder="Arrival time, celebration styling, or company GST details..."
                    ></textarea>
                  </div>
                </div>
              </div>

              <div class="pricing-ledger" data-role="ledger"></div>

              <button type="submit" class="btn-arch-primary" style="width: 100%;" data-role="submit-btn">
                Generate Reservation Request
              </button>
            </div>
          </div>
        </form>

        <div class="confirmation-card" data-role="confirmation" hidden></div>
      </div>
    `;

    const form = rootEl.querySelector(`#${uid}-form`);
    const confirmationEl = rootEl.querySelector('[data-role="confirmation"]');
    const cinValEl = rootEl.querySelector('[data-role="cin-val"]');
    const coutValEl = rootEl.querySelector('[data-role="cout-val"]');
    const nightsBadgeEl = rootEl.querySelector('[data-role="nights-badge"]');
    const monthTitleEl = rootEl.querySelector('[data-role="month-title"]');
    const prevMonthBtn = rootEl.querySelector('[data-role="prev-month"]');
    const nextMonthBtn = rootEl.querySelector('[data-role="next-month"]');
    const calGridEl = rootEl.querySelector('[data-role="cal-grid"]');
    const calHintEl = rootEl.querySelector('[data-role="cal-hint"]');

    const roomsDecBtn = rootEl.querySelector('[data-role="rooms-dec"]');
    const roomsIncBtn = rootEl.querySelector('[data-role="rooms-inc"]');
    const roomsValEl = rootEl.querySelector('[data-role="rooms-val"]');
    const adultsDecBtn = rootEl.querySelector('[data-role="adults-dec"]');
    const adultsIncBtn = rootEl.querySelector('[data-role="adults-inc"]');
    const adultsValEl = rootEl.querySelector('[data-role="adults-val"]');

    const nameInput = rootEl.querySelector(`#${uid}-name`);
    const phoneInput = rootEl.querySelector(`#${uid}-phone`);
    const notesInput = rootEl.querySelector(`#${uid}-notes`);
    const ledgerEl = rootEl.querySelector('[data-role="ledger"]');
    const radioInputs = Array.from(rootEl.querySelectorAll(`input[name="${uid}-suite"]`));

    let renderedMonthKey = '';

    function renderCalendarGrid() {
      const monthKey = `${state.viewYear}-${state.viewMonth}`;
      monthTitleEl.textContent = `${MONTHS[state.viewMonth]} ${state.viewYear}`;
      prevMonthBtn.disabled =
        state.viewYear === today.getFullYear() && state.viewMonth === today.getMonth();
      nextMonthBtn.disabled =
        state.viewYear > maxDate.getFullYear() ||
        (state.viewYear === maxDate.getFullYear() && state.viewMonth >= maxDate.getMonth());

      if (renderedMonthKey !== monthKey) {
        renderedMonthKey = monthKey;
        const firstDay = new Date(state.viewYear, state.viewMonth, 1).getDay();
        const daysInMonth = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();

        const frag = document.createDocumentFragment();
        for (let i = 0; i < firstDay; i += 1) {
          const spacer = document.createElement('span');
          spacer.className = 'cal-day-spacer';
          spacer.setAttribute('aria-hidden', 'true');
          frag.appendChild(spacer);
        }

        for (let day = 1; day <= daysInMonth; day += 1) {
          const dateObj = new Date(state.viewYear, state.viewMonth, day);
          const iso = toISO(dateObj);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'cal-day-btn';
          btn.dataset.date = iso;
          btn.textContent = String(day);
          btn.setAttribute(
            'aria-label',
            `${WEEKDAYS_LONG[dateObj.getDay()]}, ${day} ${MONTHS[state.viewMonth]} ${state.viewYear}`
          );
          if (dateObj < today) {
            btn.disabled = true;
          }
          if (dateObj.getTime() === today.getTime()) {
            btn.classList.add('is-today');
          }
          frag.appendChild(btn);
        }

        calGridEl.replaceChildren(frag);
      }

      updateCalendarHighlights(null);
    }

    function updateCalendarHighlights(hoverDate) {
      const cinTime = state.checkIn ? state.checkIn.getTime() : null;
      const coutTime = state.checkOut ? state.checkOut.getTime() : null;
      const hoverTime =
        state.selectingEnd && hoverDate && cinTime && hoverDate.getTime() > cinTime
          ? hoverDate.getTime()
          : null;

      calGridEl.querySelectorAll('.cal-day-btn').forEach((btn) => {
        const d = fromISO(btn.dataset.date);
        if (!d) return;
        const t = d.getTime();
        const isStart = cinTime !== null && t === cinTime;
        const isEnd = coutTime !== null && t === coutTime;
        const inRange = cinTime !== null && coutTime !== null && t > cinTime && t < coutTime;
        const inHover = hoverTime !== null && t > cinTime && t < hoverTime;
        const isHoverEnd = hoverTime !== null && t === hoverTime;

        btn.classList.toggle('is-start', isStart);
        btn.classList.toggle('is-end', isEnd);
        btn.classList.toggle('is-in-range', inRange);
        btn.classList.toggle('is-hover-range', inHover);
        btn.classList.toggle('is-hover-end', isHoverEnd);
        btn.setAttribute('aria-pressed', String(isStart || isEnd));
      });
    }

    function updateLedger() {
      const { suite, nights, subtotal, gst, total } = getTotals();
      ledgerEl.innerHTML = `
        <div class="ledger-line tabular-nums">
          <span>${suite.name} (${formatINR(suite.rate)} &times; ${nights} ${nights === 1 ? 'night' : 'nights'} &times; ${state.rooms} ${state.rooms === 1 ? 'room' : 'rooms'})</span>
          <span>${formatINR(subtotal)}</span>
        </div>
        <div class="ledger-line tabular-nums">
          <span>GST (12%)</span>
          <span>${formatINR(gst)}</span>
        </div>
        <div class="ledger-line ledger-line--total tabular-nums">
          <span>Total Payable</span>
          <span>${formatINR(total)}</span>
        </div>
        <p class="ledger-note">Zero advance payment online · Settle at front desk · GSTIN 08AVIPY2486M1ZL</p>
      `;
    }

    function renderConfirmation() {
      const { suite, nights, total } = getTotals();
      const waUrl = buildWhatsAppUrl(state.confirmationRef);
      form.hidden = true;
      confirmationEl.hidden = false;
      confirmationEl.innerHTML = `
        <span class="eyebrow eyebrow--accent">Confirmation Request Ready</span>
        <div><span class="confirmation-ref tabular-nums">${escapeHTML(state.confirmationRef)}</span></div>
        <h3 class="heading-suite" style="margin-bottom: 10px;">Reservation Summary</h3>
        <p class="body-copy" style="margin-bottom: 18px;">
          Tap below to send this itinerary directly to the Hotel Sarvika front desk on WhatsApp (+91 8769311980) for instant room allocation.
        </p>
        <div class="spec-list" style="margin-top: 0; margin-bottom: 24px;">
          <div class="spec-row"><span class="spec-key">Guest</span><span class="spec-val">${escapeHTML(state.guestName)} (${escapeHTML(state.guestPhone)})</span></div>
          <div class="spec-row"><span class="spec-key">Check-In</span><span class="spec-val tabular-nums">${formatDisplayDate(state.checkIn)} (12:00 PM)</span></div>
          <div class="spec-row"><span class="spec-key">Check-Out</span><span class="spec-val tabular-nums">${formatDisplayDate(state.checkOut || tomorrow)} (11:00 AM)</span></div>
          <div class="spec-row"><span class="spec-key">Suite</span><span class="spec-val">${suite.name} &middot; ${state.rooms} ${state.rooms === 1 ? 'Room' : 'Rooms'}, ${state.adults} ${state.adults === 1 ? 'Adult' : 'Adults'}</span></div>
          <div class="spec-row"><span class="spec-key">Total (${nights} ${nights === 1 ? 'Night' : 'Nights'})</span><span class="spec-val tabular-nums">${formatINR(total)} (incl. 12% GST)</span></div>
        </div>
        <div class="cta-pair" style="margin-top: 0;">
          <a href="${waUrl}" class="btn-arch-primary" target="_blank" rel="noopener noreferrer" style="flex: 1;">
            ${WHATSAPP_SVG}
            Confirm via WhatsApp
          </a>
          <button type="button" class="btn-arch-secondary" data-role="edit-booking">
            Edit
          </button>
        </div>
      `;

      confirmationEl.querySelector('[data-role="edit-booking"]')?.addEventListener('click', () => {
        state.confirmationRef = null;
        syncAllInstances(null);
      });
    }

    function syncFromState(isSelf) {
      if (state.confirmationRef) {
        renderConfirmation();
        return;
      }

      form.hidden = false;
      confirmationEl.hidden = true;

      cinValEl.textContent = formatShortDate(state.checkIn);
      coutValEl.textContent = state.checkOut ? formatShortDate(state.checkOut) : 'Select date';
      const nights = getNightCount();
      nightsBadgeEl.textContent = state.selectingEnd
        ? 'Select out'
        : `${nights} ${nights === 1 ? 'Night' : 'Nights'}`;

      calHintEl.textContent = state.selectingEnd
        ? 'Select a check-out date after your check-in.'
        : `Selected: ${formatDisplayDate(state.checkIn)} to ${formatDisplayDate(state.checkOut)}.`;

      renderCalendarGrid();

      radioInputs.forEach((r) => {
        r.checked = r.value === state.suiteId;
      });

      roomsValEl.textContent = String(state.rooms);
      adultsValEl.textContent = String(state.adults);
      roomsDecBtn.disabled = state.rooms <= 1;
      roomsIncBtn.disabled = state.rooms >= 5;
      adultsDecBtn.disabled = state.adults <= 1;
      adultsIncBtn.disabled = state.adults >= 10;

      if (!isSelf) {
        if (nameInput.value !== state.guestName) nameInput.value = state.guestName;
        if (phoneInput.value !== state.guestPhone) phoneInput.value = state.guestPhone;
        if (notesInput.value !== state.guestNotes) notesInput.value = state.guestNotes;
      }

      updateLedger();
    }

    // Event bindings
    prevMonthBtn.addEventListener('click', () => {
      if (state.viewMonth === 0) {
        state.viewMonth = 11;
        state.viewYear -= 1;
      } else {
        state.viewMonth -= 1;
      }
      syncAllInstances(instance);
    });

    nextMonthBtn.addEventListener('click', () => {
      if (state.viewMonth === 11) {
        state.viewMonth = 0;
        state.viewYear += 1;
      } else {
        state.viewMonth += 1;
      }
      syncAllInstances(instance);
    });

    calGridEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.cal-day-btn');
      if (!btn || btn.disabled) return;
      const picked = fromISO(btn.dataset.date);
      if (!picked || picked < today) return;

      if (!state.selectingEnd || picked <= state.checkIn) {
        state.checkIn = picked;
        state.checkOut = null;
        state.selectingEnd = true;
      } else {
        state.checkOut = picked;
        state.selectingEnd = false;
      }
      syncAllInstances(instance);
    });

    calGridEl.addEventListener('mouseover', (e) => {
      if (!state.selectingEnd) return;
      const btn = e.target.closest('.cal-day-btn');
      if (!btn || btn.disabled) return;
      updateCalendarHighlights(fromISO(btn.dataset.date));
    });

    calGridEl.addEventListener('mouseleave', () => {
      if (state.selectingEnd) updateCalendarHighlights(null);
    });

    radioInputs.forEach((radio) => {
      radio.addEventListener('change', () => {
        if (radio.checked) {
          state.suiteId = radio.value;
          syncAllInstances(instance);
        }
      });
    });

    roomsDecBtn.addEventListener('click', () => {
      if (state.rooms > 1) {
        state.rooms -= 1;
        if (state.adults > state.rooms * 2) {
          state.adults = state.rooms * 2;
        }
        syncAllInstances(instance);
      }
    });

    roomsIncBtn.addEventListener('click', () => {
      if (state.rooms < 5) {
        state.rooms += 1;
        syncAllInstances(instance);
      }
    });

    adultsDecBtn.addEventListener('click', () => {
      if (state.adults > 1) {
        state.adults -= 1;
        syncAllInstances(instance);
      }
    });

    adultsIncBtn.addEventListener('click', () => {
      if (state.adults < 10) {
        state.adults += 1;
        const requiredRooms = Math.ceil(state.adults / 2);
        if (requiredRooms > state.rooms && requiredRooms <= 5) {
          state.rooms = requiredRooms;
        }
        syncAllInstances(instance);
      }
    });

    [nameInput, phoneInput].forEach((input) => {
      input.addEventListener('blur', () => syncInputAria(input, true));
      input.addEventListener('input', () => {
        if (input === nameInput) state.guestName = input.value;
        if (input === phoneInput) state.guestPhone = input.value;
        if (input.getAttribute('aria-invalid') === 'true' && input.validity.valid) {
          syncInputAria(input, false);
        }
        syncHeroBar();
      });
    });

    notesInput.addEventListener('input', () => {
      state.guestNotes = notesInput.value;
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      state.guestName = nameInput.value.trim();
      state.guestPhone = phoneInput.value.trim();
      state.guestNotes = notesInput.value.trim();

      // Ensure a valid check-out date exists
      if (!state.checkOut || state.checkOut <= state.checkIn) {
        const autoOut = new Date(state.checkIn);
        autoOut.setDate(autoOut.getDate() + 1);
        state.checkOut = autoOut;
        state.selectingEnd = false;
      }

      const nameValid = nameInput.checkValidity() && state.guestName.length >= 2;
      const phoneDigits = state.guestPhone.replace(/\D/g, '');
      const phoneValid = phoneInput.checkValidity() && phoneDigits.length >= 8;

      if (!nameValid) {
        syncInputAria(nameInput, true);
        nameInput.focus();
        return;
      }
      if (!phoneValid) {
        syncInputAria(phoneInput, true);
        phoneInput.focus();
        return;
      }

      state.confirmationRef = generateRef();
      syncAllInstances(null);
    });

    const instance = {
      rootEl,
      mode,
      syncFromState
    };
    instances.push(instance);
    syncFromState(false);
    return instance;
  }

  document.addEventListener('DOMContentLoaded', () => {
    // 1. Mount any inline Booking Studio containers
    document.querySelectorAll('[data-booking-studio="inline"]').forEach((el) => {
      createStudio(el, 'inline');
    });

    // 2. Create Global Right Slide-Over Booking Drawer (<dialog>)
    const drawerDialog = document.createElement('dialog');
    drawerDialog.id = 'bookingDrawerDialog';
    drawerDialog.className = 'booking-drawer-dialog';
    drawerDialog.setAttribute('closedby', 'any');
    drawerDialog.setAttribute('aria-labelledby', 'bookingDrawerTitle');
    drawerDialog.innerHTML = `
      <div class="booking-drawer-header">
        <div>
          <span class="eyebrow" style="margin-bottom: 2px;">Hotel Sarvika Mansarovar</span>
          <h1 id="bookingDrawerTitle" class="booking-drawer-title">Direct Booking Studio</h1>
        </div>
        <button type="button" class="booking-drawer-close" id="bookingDrawerClose" aria-label="Close booking studio" autofocus>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div class="booking-drawer-body" id="bookingDrawerMount"></div>
    `;
    document.body.appendChild(drawerDialog);

    const drawerMount = drawerDialog.querySelector('#bookingDrawerMount');
    const drawerCloseBtn = drawerDialog.querySelector('#bookingDrawerClose');
    createStudio(drawerMount, 'drawer');

    const openBookingDrawer = (opts = {}) => {
      if (opts.suite && SUITES[opts.suite]) {
        state.suiteId = opts.suite;
        state.confirmationRef = null;
        syncAllInstances(null);
      }
      if (typeof drawerDialog.showModal === 'function') {
        if (!drawerDialog.open) drawerDialog.showModal();
      } else {
        drawerDialog.setAttribute('open', '');
      }
    };

    drawerCloseBtn.addEventListener('click', () => {
      if (typeof drawerDialog.close === 'function') drawerDialog.close();
      else drawerDialog.removeAttribute('open');
    });

    // Safari pointerdown + pointerup fallback for closedby="any"
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = drawerDialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      drawerDialog.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e);
      });
      drawerDialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e)) drawerDialog.close();
      });
    }

    // Global [data-open-booking] triggers (header Reserve, suite CTAs, mobile concierge bar, hero bar)
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-booking]');
      if (!trigger) return;
      e.preventDefault();
      const targetSuite = trigger.getAttribute('data-suite');
      openBookingDrawer({ suite: targetSuite });
    });

    syncHeroBar();
    window.SarvikaBooking = {
      open: openBookingDrawer,
      getState: () => ({ ...state })
    };
  });
})();
