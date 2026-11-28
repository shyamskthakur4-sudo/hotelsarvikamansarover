/**
 * HOTEL SARVIKA MANSAROVAR — ARCHITECTURAL BOOKING STUDIO
 * Clean calendar-free Check-In (Day + Month/Year) & Nights stepper, visual suite selector,
 * tactile occupancy steppers, zero-placeholder 16px inputs, tabular-nums 12% GST ledger,
 * SRV-2026-XXXX itinerary confirmation & right Slide-Over Drawer.
 */
(function () {
  'use strict';

  const SUITES = {
    '1500': {
      id: '1500',
      name: 'Deluxe Room',
      rate: 1500,
      spec: 'Queen Bed · Split AC',
      img: 'assets/images/web/DSC00368.jpg',
      alt: 'Deluxe Room with queen bed at Hotel Sarvika Mansarovar'
    },
    '2000': {
      id: '2000',
      name: 'Signature Premium',
      rate: 2000,
      spec: 'King Bed · Study Desk',
      img: 'assets/images/web/DSC00281.jpg',
      alt: 'Signature Premium suite with king bed at Hotel Sarvika Mansarovar'
    }
  };

  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const WHATSAPP_SVG =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.03 2a9.97 9.97 0 0 0-8.49 15.23L2 22l4.91-1.29A9.97 9.97 0 1 0 12.03 2Zm5.82 14.09c-.25.7-1.45 1.34-2 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.38-5.15-4.58-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.27-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.53.25.61.85 2.09.92 2.24.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.17-.32.39-.45.52-.15.15-.3.31-.13.61.17.3.78 1.29 1.67 2.08 1.15 1.03 2.12 1.35 2.42 1.5.3.15.48.12.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.13.08.74-.17 1.44Z"/></svg>';

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Build next 15 months from current month
  const MONTH_OPTIONS = [];
  for (let offset = 0; offset < 15; offset += 1) {
    const d = new Date(today.getFullYear(), today.getMonth() + offset, 1);
    MONTH_OPTIONS.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      year: d.getFullYear(),
      month: d.getMonth(),
      label: `${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`
    });
  }

  function toISO(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatDisplayDate(d) {
    return `${WEEKDAYS_SHORT[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')} ${MONTHS_SHORT[d.getMonth()]}`;
  }

  function formatFullDate(d) {
    return `${String(d.getDate()).padStart(2, '0')} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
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
    nights: 1,
    suiteId: '1500',
    rooms: 1,
    adults: 2,
    guestName: '',
    guestPhone: '',
    guestNotes: '',
    confirmationRef: null
  };

  function getCheckOutDate() {
    const out = new Date(state.checkIn.getFullYear(), state.checkIn.getMonth(), state.checkIn.getDate() + state.nights);
    return out;
  }

  function getTotals() {
    const suite = SUITES[state.suiteId] || SUITES['1500'];
    const subtotal = suite.rate * state.nights * state.rooms;
    const gst = Math.round(subtotal * 0.12);
    const total = subtotal + gst;
    return { suite, nights: state.nights, subtotal, gst, total };
  }

  function generateRef() {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `SRV-2026-${num}`;
  }

  function buildWhatsAppUrl(refId) {
    const { suite, nights, total } = getTotals();
    const cin = toISO(state.checkIn);
    const cout = toISO(getCheckOutDate());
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

  const instances = [];

  function syncHeroBar() {
    const heroCheckin = document.getElementById('heroCheckinVal');
    const heroCheckout = document.getElementById('heroCheckoutVal');
    const heroSuite = document.getElementById('heroSuiteVal');
    if (heroCheckin) heroCheckin.textContent = formatFullDate(state.checkIn);
    if (heroCheckout) {
      heroCheckout.textContent = `${formatFullDate(getCheckOutDate())} · ${state.nights}N`;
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
          <!-- 01 / STAY DATES (NO CALENDAR CLUTTER) -->
          <div class="studio-block">
            <span class="studio-step-label" style="margin-bottom: 10px;">01 / Stay Dates</span>

            <div class="stay-dates-row">
              <div class="date-select-group">
                <label class="field-label" for="${uid}-day">Check-In Date</label>
                <div class="date-select-pair">
                  <select id="${uid}-day" name="checkin_day" class="date-select-control tabular-nums" aria-label="Check-in day"></select>
                  <span class="date-select-sep" aria-hidden="true"></span>
                  <select id="${uid}-month" name="checkin_month" class="date-select-control tabular-nums" aria-label="Check-in month and year">
                    ${MONTH_OPTIONS.map((m) => `<option value="${m.key}">${m.label}</option>`).join('')}
                  </select>
                </div>
              </div>

              <div class="date-select-group">
                <span class="field-label">Nights</span>
                <div class="nights-stepper-box">
                  <button type="button" class="stepper-btn" data-role="nights-dec" aria-label="Decrease nights">&minus;</button>
                  <span class="nights-val tabular-nums" data-role="nights-val">1 Night</span>
                  <button type="button" class="stepper-btn" data-role="nights-inc" aria-label="Increase nights">+</button>
                </div>
              </div>
            </div>

            <div class="stay-window-readout tabular-nums" data-role="stay-readout"></div>
          </div>

          <!-- 02 / SUITE -->
          <div class="studio-block">
            <fieldset class="studio-fieldset">
              <legend class="studio-step-label" style="margin-bottom: 10px;">02 / Select Suite</legend>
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
                      <img src="${s.img}" alt="${s.alt}" class="suite-thumb" width="56" height="48" loading="lazy">
                      <div class="suite-card-main">
                        <div class="suite-card-top">
                          <span class="suite-card-title">${s.name}</span>
                          <span class="suite-card-price tabular-nums">${formatINR(s.rate)}</span>
                        </div>
                        <div class="suite-card-bottom">
                          <span class="suite-card-spec">${s.spec}</span>
                          <span class="suite-card-tax tabular-nums">+ 12% GST</span>
                        </div>
                      </div>
                    </label>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </fieldset>
          </div>

          <!-- 03 / OCCUPANCY -->
          <div class="studio-block">
            <span class="studio-step-label" style="margin-bottom: 10px;">03 / Rooms &amp; Guests</span>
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
                <span class="stepper-label">Adults (Max 2/Rm)</span>
                <div class="stepper-controls">
                  <button type="button" class="stepper-btn" data-role="adults-dec" aria-label="Decrease adults">&minus;</button>
                  <span class="stepper-count tabular-nums" data-role="adults-val">2</span>
                  <button type="button" class="stepper-btn" data-role="adults-inc" aria-label="Increase adults">+</button>
                </div>
              </div>
            </div>
          </div>

          <!-- 04 / GUEST DETAILS (ZERO PLACEHOLDERS) -->
          <div class="studio-block">
            <span class="studio-step-label" style="margin-bottom: 10px;">04 / Guest Details</span>
            <div class="studio-fields-grid">
              <div class="field-group">
                <label class="field-label" for="${uid}-name">Full Name <span aria-hidden="true">*</span></label>
                <input
                  type="text"
                  id="${uid}-name"
                  name="full_name"
                  autocomplete="name"
                  class="field-input"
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
                  pattern="[0-9+\\-\\s()]{8,18}"
                  required
                  data-error="${uid}-phone-err"
                  aria-invalid="false"
                >
                <span id="${uid}-phone-err" class="field-error">Enter a valid 10-digit mobile or WhatsApp number.</span>
              </div>

              <div class="field-group field-group--full">
                <label class="field-label" for="${uid}-notes">Special Requests or Corporate GSTIN</label>
                <input
                  type="text"
                  id="${uid}-notes"
                  name="notes"
                  class="field-input"
                >
              </div>
            </div>
          </div>

          <div class="pricing-ledger" data-role="ledger"></div>

          <button type="submit" class="btn-arch-primary" style="width: 100%;" data-role="submit-btn">
            Request Reservation
          </button>
        </form>

        <div class="confirmation-card" data-role="confirmation" hidden></div>
      </div>
    `;

    const form = rootEl.querySelector(`#${uid}-form`);
    const confirmationEl = rootEl.querySelector('[data-role="confirmation"]');
    const daySelect = rootEl.querySelector(`#${uid}-day`);
    const monthSelect = rootEl.querySelector(`#${uid}-month`);
    const nightsDecBtn = rootEl.querySelector('[data-role="nights-dec"]');
    const nightsIncBtn = rootEl.querySelector('[data-role="nights-inc"]');
    const nightsValEl = rootEl.querySelector('[data-role="nights-val"]');
    const stayReadoutEl = rootEl.querySelector('[data-role="stay-readout"]');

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

    function populateDays() {
      const y = state.checkIn.getFullYear();
      const m = state.checkIn.getMonth();
      const daysInMonth = new Date(y, m + 1, 0).getDate();
      const isCurrentMonth = y === today.getFullYear() && m === today.getMonth();
      const minDay = isCurrentMonth ? today.getDate() : 1;

      const options = [];
      for (let d = minDay; d <= daysInMonth; d += 1) {
        const dt = new Date(y, m, d);
        options.push(`<option value="${d}">${String(d).padStart(2, '0')} (${WEEKDAYS_SHORT[dt.getDay()]})</option>`);
      }
      daySelect.innerHTML = options.join('');
      daySelect.value = String(state.checkIn.getDate());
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
        <p class="ledger-note">Zero advance fee online · Settle at front desk · GSTIN 08AVIPY2486M1ZL</p>
      `;
    }

    function renderConfirmation() {
      const { suite, nights, total } = getTotals();
      const checkOut = getCheckOutDate();
      const waUrl = buildWhatsAppUrl(state.confirmationRef);
      form.hidden = true;
      confirmationEl.hidden = false;
      confirmationEl.innerHTML = `
        <span class="eyebrow eyebrow--accent">Confirmation Request Ready</span>
        <div><span class="confirmation-ref tabular-nums">${escapeHTML(state.confirmationRef)}</span></div>
        <h3 class="heading-suite" style="margin-bottom: 8px;">Reservation Itinerary</h3>
        <p class="body-copy" style="margin-bottom: 18px;">
          Send this reference directly to our reception desk on WhatsApp (+91 8769311980) for instant room allocation.
        </p>
        <div class="spec-list" style="margin-top: 0; margin-bottom: 24px;">
          <div class="spec-row"><span class="spec-key">Guest</span><span class="spec-val">${escapeHTML(state.guestName)} (${escapeHTML(state.guestPhone)})</span></div>
          <div class="spec-row"><span class="spec-key">Check-In</span><span class="spec-val tabular-nums">${formatFullDate(state.checkIn)} · 12:00 PM</span></div>
          <div class="spec-row"><span class="spec-key">Check-Out</span><span class="spec-val tabular-nums">${formatFullDate(checkOut)} · 11:00 AM</span></div>
          <div class="spec-row"><span class="spec-key">Suite</span><span class="spec-val">${suite.name} &middot; ${state.rooms} ${state.rooms === 1 ? 'Room' : 'Rooms'}, ${state.adults} ${state.adults === 1 ? 'Adult' : 'Adults'}</span></div>
          <div class="spec-row"><span class="spec-key">Total (${nights} ${nights === 1 ? 'Night' : 'Nights'})</span><span class="spec-val tabular-nums">${formatINR(total)} (incl. 12% GST)</span></div>
        </div>
        <div class="cta-pair" style="margin-top: 0;">
          <a href="${waUrl}" class="btn-arch-primary" target="_blank" rel="noopener noreferrer" style="flex: 1;">
            ${WHATSAPP_SVG}
            Confirm via WhatsApp
          </a>
          <button type="button" class="btn-arch-secondary" data-role="edit-booking">
            Edit Details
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

      const monthKey = `${state.checkIn.getFullYear()}-${String(state.checkIn.getMonth() + 1).padStart(2, '0')}`;
      monthSelect.value = monthKey;
      populateDays();

      nightsValEl.textContent = `${state.nights} ${state.nights === 1 ? 'Night' : 'Nights'}`;
      nightsDecBtn.disabled = state.nights <= 1;
      nightsIncBtn.disabled = state.nights >= 30;

      const out = getCheckOutDate();
      stayReadoutEl.innerHTML = `
        <span>Check-Out: <strong>${formatDisplayDate(out)} ${out.getFullYear()}</strong> (11:00 AM)</span>
      `;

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

    monthSelect.addEventListener('change', () => {
      const [yStr, mStr] = monthSelect.value.split('-');
      const year = parseInt(yStr, 10);
      const month = parseInt(mStr, 10) - 1;
      const daysInTarget = new Date(year, month + 1, 0).getDate();
      const isCurrent = year === today.getFullYear() && month === today.getMonth();
      const minDay = isCurrent ? today.getDate() : 1;
      const clampedDay = Math.min(daysInTarget, Math.max(minDay, state.checkIn.getDate()));
      state.checkIn = new Date(year, month, clampedDay);
      syncAllInstances(instance);
    });

    daySelect.addEventListener('change', () => {
      const day = parseInt(daySelect.value, 10) || today.getDate();
      state.checkIn = new Date(state.checkIn.getFullYear(), state.checkIn.getMonth(), day);
      syncAllInstances(instance);
    });

    nightsDecBtn.addEventListener('click', () => {
      if (state.nights > 1) {
        state.nights -= 1;
        syncAllInstances(instance);
      }
    });

    nightsIncBtn.addEventListener('click', () => {
      if (state.nights < 30) {
        state.nights += 1;
        syncAllInstances(instance);
      }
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
        instances.forEach((other) => {
          if (other !== instance) other.syncFromState(false);
        });
        syncHeroBar();
      });
    });

    notesInput.addEventListener('input', () => {
      state.guestNotes = notesInput.value;
      instances.forEach((other) => {
        if (other !== instance) other.syncFromState(false);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      state.guestName = nameInput.value.trim();
      state.guestPhone = phoneInput.value.trim();
      state.guestNotes = notesInput.value.trim();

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
    document.querySelectorAll('[data-booking-studio="inline"]').forEach((el) => {
      createStudio(el, 'inline');
    });

    const drawerDialog = document.createElement('dialog');
    drawerDialog.id = 'bookingDrawerDialog';
    drawerDialog.className = 'booking-drawer-dialog';
    drawerDialog.setAttribute('closedby', 'any');
    drawerDialog.setAttribute('aria-labelledby', 'bookingDrawerTitle');
    drawerDialog.innerHTML = `
      <div class="booking-drawer-header">
        <div>
          <span class="eyebrow" style="margin-bottom: 2px;">Hotel Sarvika Mansarovar</span>
          <h1 id="bookingDrawerTitle" class="booking-drawer-title">Direct Booking</h1>
        </div>
        <button type="button" class="booking-drawer-close" id="bookingDrawerClose" aria-label="Close booking drawer" autofocus>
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
