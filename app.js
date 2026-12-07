/**
 * Ivana Schotterlová — Webová vizitka & Reservanto.cz integrace
 *
 * Jak přepnout na ostrý rezervační systém Reservanto.cz:
 * 1. Změňte `mode` z 'mock' na 'iframe'.
 * 2. Do `iframeUrl` vložte rezervační URL ze svého účtu Reservanto.cz
 *    (např. 'https://booking.reservanto.cz/Modal/?id=XXXXX').
 */

const RESERVANTO_CONFIG = {
  mode: 'mock', // 'mock' | 'iframe'
  iframeUrl: '', // např. 'https://booking.reservanto.cz/Modal/?id=12345'
  iframeTitle: 'Online rezervace — Ivana Schotterlová (Reservanto.cz)',
};

const SERVICES = [
  {
    id: 'coaching',
    name: 'Coaching',
    subtitle: 'Osobnostní, životní, profesní i sportovní coaching',
    duration: '60 min',
  },
  {
    id: 'kondicni-trenink',
    name: 'Komplexní kondiční trénink',
    subtitle: 'Silová příprava, mobilita & kondice',
    duration: '60 min',
  },
  {
    id: 'poradenstvi',
    name: 'Poradenství',
    subtitle: 'Osobní rozvoj, životní styl, trénink & regenerace',
    duration: '45 min',
  },
];

const DEFAULT_SLOTS = ['07:30', '09:00', '10:30', '13:00', '15:00', '16:30', '18:00', '19:15'];

// Simulovaná obsazenost podle indexu dne pro realistický náhled
const MOCK_BOOKED_BY_DAY = {
  0: ['09:00', '16:30', '18:00'],
  1: ['07:30', '15:00'],
  2: ['10:30', '18:00', '19:15'],
  3: ['09:00', '13:00'],
  4: ['15:00', '16:30'],
  5: ['10:30'],
};

const DAY_NAMES_CS = ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'];

function generateUpcomingDates(count = 6) {
  const dates = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  cursor.setDate(cursor.getDate() + 1); // začít zítřkem

  while (dates.length < count) {
    if (cursor.getDay() !== 0) {
      // neděle volno
      const dayIdx = dates.length;
      const d = cursor.getDate();
      const m = cursor.getMonth() + 1;
      const dayLabel = DAY_NAMES_CS[cursor.getDay()];
      dates.push({
        id: cursor.toISOString().slice(0, 10),
        dayName: dayLabel,
        shortDate: `${d}. ${m}.`,
        fullLabel: `${dayLabel} ${d}. ${m}. ${cursor.getFullYear()}`,
        bookedSlots: MOCK_BOOKED_BY_DAY[dayIdx] || [],
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

const UPCOMING_DATES = generateUpcomingDates(6);

const bookingState = {
  step: 1, // 1 = služba & termín, 2 = kontaktní údaje, 3 = potvrzení
  serviceId: 'coaching',
  dateId: UPCOMING_DATES[0].id,
  slot: null,
  clientName: '',
  clientEmail: '',
  clientPhone: '',
  clientNote: '',
  bookingCode: '',
};

function getSelectedService() {
  return SERVICES.find((s) => s.id === bookingState.serviceId) || SERVICES[0];
}

function getSelectedDate() {
  return UPCOMING_DATES.find((d) => d.id === bookingState.dateId) || UPCOMING_DATES[0];
}

function getFirstAvailableSlot(dateObj) {
  return DEFAULT_SLOTS.find((slot) => !dateObj.bookedSlots.includes(slot)) || DEFAULT_SLOTS[0];
}

bookingState.slot = getFirstAvailableSlot(UPCOMING_DATES[0]);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderReservantoWidget() {
  const mount = document.getElementById('reservanto-mount');
  const modeTag = document.getElementById('widget-mode-tag');
  if (!mount) return;

  if (RESERVANTO_CONFIG.mode === 'iframe' && RESERVANTO_CONFIG.iframeUrl) {
    if (modeTag) modeTag.textContent = 'Online systém';
    mount.style.padding = '0';
    mount.innerHTML = `
      <iframe
        src="${escapeHtml(RESERVANTO_CONFIG.iframeUrl)}"
        title="${escapeHtml(RESERVANTO_CONFIG.iframeTitle)}"
        class="widget-iframe"
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
      ></iframe>
    `;
    return;
  }

  if (modeTag) modeTag.textContent = 'Interaktivní mock';
  renderMockWidget(mount);
}

function renderMockWidget(mount) {
  const service = getSelectedService();
  const dateObj = getSelectedDate();

  const progressHtml = `
    <div class="mock-progress" role="list" aria-label="Kroky rezervace">
      <div class="mock-progress-item ${bookingState.step === 1 ? 'is-active' : 'is-done'}" role="listitem">
        1. Služba &amp; termín
      </div>
      <div class="mock-progress-item ${
        bookingState.step === 2 ? 'is-active' : bookingState.step > 2 ? 'is-done' : ''
      }" role="listitem">
        2. Vaše údaje
      </div>
      <div class="mock-progress-item ${bookingState.step === 3 ? 'is-active' : ''}" role="listitem">
        3. Potvrzení
      </div>
    </div>
  `;

  if (bookingState.step === 1) {
    const servicesHtml = SERVICES.map(
      (item) => `
        <button
          type="button"
          class="mock-service-option ${item.id === bookingState.serviceId ? 'is-selected' : ''}"
          data-mock-service="${item.id}"
          aria-pressed="${item.id === bookingState.serviceId}"
        >
          <span>
            <span class="mock-service-name">${escapeHtml(item.name)}</span>
            <span class="mock-service-sub">${escapeHtml(item.subtitle)}</span>
          </span>
          <span class="mock-service-duration">${escapeHtml(item.duration)}</span>
        </button>
      `
    ).join('');

    const datesHtml = UPCOMING_DATES.map(
      (d) => `
        <button
          type="button"
          class="mock-date-btn ${d.id === bookingState.dateId ? 'is-selected' : ''}"
          data-mock-date="${d.id}"
          aria-pressed="${d.id === bookingState.dateId}"
        >
          <span class="mock-date-day">${escapeHtml(d.dayName)}</span>
          <span class="mock-date-num">${escapeHtml(d.shortDate)}</span>
        </button>
      `
    ).join('');

    const slotsHtml = DEFAULT_SLOTS.map((slot) => {
      const isBooked = dateObj.bookedSlots.includes(slot);
      const isSelected = bookingState.slot === slot && !isBooked;
      return `
        <button
          type="button"
          class="mock-slot-btn ${isSelected ? 'is-selected' : ''}"
          data-mock-slot="${slot}"
          ${isBooked ? 'disabled aria-disabled="true" title="Obsazeno"' : ''}
        >
          ${slot}
        </button>
      `;
    }).join('');

    mount.innerHTML = `
      ${progressHtml}

      <span class="mock-section-label">Vyberte službu</span>
      <div class="mock-service-list">${servicesHtml}</div>

      <span class="mock-section-label">Vyberte datum</span>
      <div class="mock-dates">${datesHtml}</div>

      <span class="mock-section-label">Volné časy (${escapeHtml(dateObj.fullLabel)})</span>
      <div class="mock-slots">${slotsHtml}</div>

      <div class="mock-summary-bar">
        <span>
          Vybráno: <strong>${escapeHtml(service.name)}</strong> · ${escapeHtml(dateObj.dayName)} ${escapeHtml(dateObj.shortDate)} v <strong>${escapeHtml(bookingState.slot || '—')}</strong>
        </span>
      </div>

      <button type="button" class="btn btn-dark btn-block" id="mock-next-step">
        <span>Pokračovat k údajům</span>
        <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      </button>
    `;

    bindStep1Events(mount);
    return;
  }

  if (bookingState.step === 2) {
    mount.innerHTML = `
      ${progressHtml}

      <div class="mock-summary-bar">
        <span>
          <strong>${escapeHtml(service.name)}</strong> (${escapeHtml(service.duration)})
        </span>
        <span>${escapeHtml(dateObj.fullLabel)} · <strong>${escapeHtml(bookingState.slot)}</strong></span>
      </div>

      <form class="mock-form" id="mock-booking-form" novalidate>
        <div class="form-field">
          <label for="client-name">Jméno a příjmení *</label>
          <input
            type="text"
            id="client-name"
            name="clientName"
            placeholder="Např. Jan Novák"
            value="${escapeHtml(bookingState.clientName)}"
            required
          />
        </div>

        <div class="mock-form-row">
          <div class="form-field">
            <label for="client-email">E-mail *</label>
            <input
              type="email"
              id="client-email"
              name="clientEmail"
              placeholder="jan.novak@email.cz"
              value="${escapeHtml(bookingState.clientEmail)}"
              required
            />
          </div>
          <div class="form-field">
            <label for="client-phone">Telefon *</label>
            <input
              type="tel"
              id="client-phone"
              name="clientPhone"
              placeholder="+420 777 123 456"
              value="${escapeHtml(bookingState.clientPhone)}"
              required
            />
          </div>
        </div>

        <div class="form-field">
          <label for="client-note">Poznámka (volitelné)</label>
          <textarea
            id="client-note"
            name="clientNote"
            rows="2"
            placeholder="Krátce k vašemu cíli nebo zdravotnímu omezení…"
          >${escapeHtml(bookingState.clientNote)}</textarea>
        </div>

        <div class="form-error" id="mock-form-error" role="alert"></div>

        <div class="mock-actions">
          <button type="button" class="btn btn-ghost-dark" id="mock-prev-step">
            Zpět na termín
          </button>
          <button type="submit" class="btn btn-dark" id="mock-submit-booking">
            Potvrdit rezervaci
          </button>
        </div>
      </form>
      <p class="mock-disclaimer">
        Ukázkový režim: formulář nikam neodesílá osobní údaje. Po napojení na Reservanto.cz se použije ostrý formulář.
      </p>
    `;

    bindStep2Events(mount);
    return;
  }

  // Step 3 — Confirmation
  mount.innerHTML = `
    ${progressHtml}

    <div class="mock-confirmation">
      <div class="confirm-icon" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>
      <h3>Rezervace přijata</h3>
      <p>
        Děkujeme, ${escapeHtml(bookingState.clientName)}. V ostrém provozu Reservanto.cz by vám nyní přišlo potvrzení na e-mail <strong>${escapeHtml(bookingState.clientEmail)}</strong>.
      </p>

      <div class="confirm-details">
        <div class="confirm-row">
          <span>Kód náhledu</span>
          <strong>${escapeHtml(bookingState.bookingCode)}</strong>
        </div>
        <div class="confirm-row">
          <span>Služba</span>
          <strong>${escapeHtml(service.name)} (${escapeHtml(service.duration)})</strong>
        </div>
        <div class="confirm-row">
          <span>Termín</span>
          <strong>${escapeHtml(dateObj.fullLabel)} v ${escapeHtml(bookingState.slot)}</strong>
        </div>
        <div class="confirm-row">
          <span>Telefon</span>
          <strong>${escapeHtml(bookingState.clientPhone)}</strong>
        </div>
      </div>

      <button type="button" class="btn btn-dark" id="mock-reset-booking">
        Vytvořit další rezervaci
      </button>
      <p class="mock-disclaimer">
        Jedná se o lokální demo simulaci widgetu Reservanto.cz.
      </p>
    </div>
  `;

  const resetBtn = mount.querySelector('#mock-reset-booking');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      bookingState.step = 1;
      bookingState.clientNote = '';
      renderReservantoWidget();
    });
  }
}

function bindStep1Events(mount) {
  mount.querySelectorAll('[data-mock-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      bookingState.serviceId = btn.dataset.mockService;
      renderReservantoWidget();
    });
  });

  mount.querySelectorAll('[data-mock-date]').forEach((btn) => {
    btn.addEventListener('click', () => {
      bookingState.dateId = btn.dataset.mockDate;
      const dateObj = getSelectedDate();
      if (!bookingState.slot || dateObj.bookedSlots.includes(bookingState.slot)) {
        bookingState.slot = getFirstAvailableSlot(dateObj);
      }
      renderReservantoWidget();
    });
  });

  mount.querySelectorAll('[data-mock-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      bookingState.slot = btn.dataset.mockSlot;
      renderReservantoWidget();
    });
  });

  const nextBtn = mount.querySelector('#mock-next-step');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (!bookingState.slot) return;
      bookingState.step = 2;
      renderReservantoWidget();
    });
  }
}

function bindStep2Events(mount) {
  const prevBtn = mount.querySelector('#mock-prev-step');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      bookingState.step = 1;
      renderReservantoWidget();
    });
  }

  const form = mount.querySelector('#mock-booking-form');
  const errorEl = mount.querySelector('#mock-form-error');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const name = String(formData.get('clientName') || '').trim();
    const email = String(formData.get('clientEmail') || '').trim();
    const phone = String(formData.get('clientPhone') || '').trim();
    const note = String(formData.get('clientNote') || '').trim();

    if (!name || !email || !phone) {
      if (errorEl) errorEl.textContent = 'Vyplňte prosím všechna povinná pole (*).';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (errorEl) errorEl.textContent = 'Zadejte prosím platnou e-mailovou adresu.';
      return;
    }

    bookingState.clientName = name;
    bookingState.clientEmail = email;
    bookingState.clientPhone = phone;
    bookingState.clientNote = note;
    bookingState.bookingCode = `DEMO-${Math.floor(1000 + Math.random() * 9000)}`;
    bookingState.step = 3;
    renderReservantoWidget();
  });
}

function setupServiceShortcuts() {
  document.querySelectorAll('[data-book-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetService = btn.dataset.bookService;
      if (targetService) {
        bookingState.serviceId = targetService;
        bookingState.step = 1;
        renderReservantoWidget();
      }
      const bookingSection = document.getElementById('rezervace');
      if (bookingSection) {
        bookingSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

function setupMobileNav() {
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;

  const closeMenu = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Otevřít navigaci');
  };

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Zavřít navigaci' : 'Otevřít navigaci');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
}

function setupScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

function init() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  renderReservantoWidget();
  setupServiceShortcuts();
  setupMobileNav();
  setupScrollReveal();
}

document.addEventListener('DOMContentLoaded', init);
