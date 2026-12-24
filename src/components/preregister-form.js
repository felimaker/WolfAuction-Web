import { submitPreRegistration } from '../lib/supabase.js';

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;

const COUNTRY_CODES = [
  { code: '+1', label: '🇺🇸 +1 (EE.UU./CA)' },
  { code: '+52', label: '🇲🇽 +52 (México)' },
  { code: '+57', label: '🇨🇴 +57 (Colombia)' },
  { code: '+58', label: '🇻🇪 +58 (Venezuela)' },
  { code: '+51', label: '🇵🇪 +51 (Perú)' },
  { code: '+54', label: '🇦🇷 +54 (Argentina)' },
  { code: '+56', label: '🇨🇱 +56 (Chile)' },
  { code: '+593', label: '🇪🇨 +593 (Ecuador)' },
  { code: '+34', label: '🇪🇸 +34 (España)' }
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let turnstileScriptPromise = null;
function loadTurnstileScript() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (turnstileScriptPromise) return turnstileScriptPromise;

  turnstileScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.turnstile);
    script.onerror = () => reject(new Error('No se pudo cargar la verificación anti-bots.'));
    document.head.appendChild(script);
  });

  return turnstileScriptPromise;
}

export function mountPreRegisterForm(containerId, { source = 'index', title, subtitle } = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const heading = escapeHtml(title || 'Pre-Registro Prioritario');
  const sub = escapeHtml(
    subtitle ||
      'Reserva tu cupo en segundos. Solo necesitamos tu nombre, teléfono y saber si usas WhatsApp.'
  );

  container.innerHTML = `
    <div class="wa-card wa-form-card">
      <div class="wa-form-header">
        <span class="wa-badge" style="margin-bottom:10px;">
          <span class="wa-badge-dot"></span>
          Acceso Previo WolfAuction
        </span>
        <h2>${heading}</h2>
        <p>${sub}</p>
      </div>

      <form class="wa-form" id="waPreForm-${containerId}" novalidate>
        <!-- Honeypot anti-bots -->
        <div style="position:absolute;left:-9999px;opacity:0;pointer-events:none;" aria-hidden="true">
          <label for="waWebsite-${containerId}">Website</label>
          <input id="waWebsite-${containerId}" name="website" type="text" tabindex="-1" autocomplete="off" />
        </div>

        <div class="wa-field">
          <label for="waName-${containerId}">
            <span>Nombre completo *</span>
          </label>
          <input
            id="waName-${containerId}"
            name="fullName"
            type="text"
            maxlength="120"
            class="wa-input"
            placeholder="Ej. Carlos Mendoza"
            autocomplete="name"
            required
          />
        </div>

        <div class="wa-field">
          <label for="waPhone-${containerId}">
            <span>Número de teléfono *</span>
          </label>
          <div class="wa-phone-row">
            <select id="waCountry-${containerId}" name="countryCode" class="wa-select" aria-label="Código de país">
              ${COUNTRY_CODES.map(
                (c) => `<option value="${c.code}">${c.label}</option>`
              ).join('')}
            </select>
            <input
              id="waPhone-${containerId}"
              name="phoneNumber"
              type="tel"
              inputmode="tel"
              maxlength="24"
              class="wa-input"
              placeholder="(305) 555-1234"
              autocomplete="tel-national"
              required
            />
          </div>
          <div id="waPhoneStatus-${containerId}" class="wa-phone-status is-wa">
            <span>✓ Verificaremos tu número para enviarte acceso por WhatsApp</span>
          </div>
        </div>

        <div class="wa-field">
          <label>
            <span>¿Este número tiene WhatsApp? *</span>
          </label>
          <div class="wa-wa-toggle" role="radiogroup" aria-label="¿Tiene WhatsApp?">
            <label class="wa-wa-option">
              <input type="radio" name="hasWhatsapp-${containerId}" value="yes" checked />
              <span class="wa-wa-pill yes">✓ Sí, tiene WhatsApp</span>
            </label>
            <label class="wa-wa-option">
              <input type="radio" name="hasWhatsapp-${containerId}" value="no" />
              <span class="wa-wa-pill no">✕ No, solo teléfono</span>
            </label>
          </div>
        </div>

        <div class="wa-field">
          <label for="waEmail-${containerId}">
            <span>Correo electrónico</span>
            <span class="wa-optional">(Opcional)</span>
          </label>
          <input
            id="waEmail-${containerId}"
            name="email"
            type="email"
            maxlength="160"
            class="wa-input"
            placeholder="tu@correo.com"
            autocomplete="email"
          />
        </div>

        <div id="waTurnstile-${containerId}" style="display:flex;justify-content:center;min-height:65px;"></div>

        <div id="waError-${containerId}" class="wa-error-box" role="alert" aria-live="polite"></div>

        <button id="waSubmit-${containerId}" type="submit" class="wa-btn wa-btn-primary" style="width:100%;">
          Completar Pre-Registro
        </button>
      </form>

      <div id="waSuccess-${containerId}" class="wa-success-box" aria-live="polite">
        <div class="wa-success-icon">✓</div>
        <h3 style="margin:0 0 8px;font-size:1.35rem;font-weight:800;">¡Pre-Registro Confirmado!</h3>
        <p id="waSuccessSummary-${containerId}" style="margin:0 0 18px;color:var(--wa-muted);font-size:0.94rem;"></p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">
          <a
            href="https://wa.me/14695596166?text=Hola%20WolfAuction%2C%20acabo%20de%20hacer%20mi%20pre-registro."
            target="_blank"
            rel="noopener noreferrer"
            class="wa-btn wa-btn-whatsapp"
          >
            Escribir por WhatsApp ahora
          </a>
          <button type="button" id="waReset-${containerId}" class="wa-btn wa-btn-secondary">
            Registrar otro número
          </button>
        </div>
      </div>
    </div>
  `;

  const form = document.getElementById(`waPreForm-${containerId}`);
  const countryEl = document.getElementById(`waCountry-${containerId}`);
  const phoneEl = document.getElementById(`waPhone-${containerId}`);
  const statusEl = document.getElementById(`waPhoneStatus-${containerId}`);
  const errorEl = document.getElementById(`waError-${containerId}`);
  const submitBtn = document.getElementById(`waSubmit-${containerId}`);
  const successBox = document.getElementById(`waSuccess-${containerId}`);
  const summaryEl = document.getElementById(`waSuccessSummary-${containerId}`);
  const resetBtn = document.getElementById(`waReset-${containerId}`);
  const turnstileBox = document.getElementById(`waTurnstile-${containerId}`);
  const radios = form.querySelectorAll(`input[name="hasWhatsapp-${containerId}"]`);

  let turnstileToken = '';
  let turnstileWidgetId = null;

  if (TURNSTILE_SITE_KEY) {
    loadTurnstileScript()
      .then((turnstile) => {
        turnstileWidgetId = turnstile.render(turnstileBox, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: 'dark',
          callback: (token) => {
            turnstileToken = token;
            clearError();
          },
          'expired-callback': () => {
            turnstileToken = '';
          },
          'error-callback': () => {
            turnstileToken = '';
          }
        });
      })
      .catch(() => {
        showError('No pudimos cargar la verificación anti-bots. Recarga la página.');
      });
  }

  function updatePhoneHint() {
    const isWa = form.querySelector(`input[name="hasWhatsapp-${containerId}"]:checked`)?.value === 'yes';
    const digits = phoneEl.value.replace(/\D/g, '');
    const preview = escapeHtml(digits ? `${countryEl.value} ${phoneEl.value.trim()}` : 'tu número');

    if (isWa) {
      statusEl.className = 'wa-phone-status is-wa';
      statusEl.innerHTML = `<span>✓ WhatsApp activo para <strong>${preview}</strong></span>`;
    } else {
      statusEl.className = 'wa-phone-status';
      statusEl.innerHTML = `<span>ℹ Registraremos <strong>${preview}</strong> como contacto sin WhatsApp (llamada/SMS)</span>`;
    }
  }

  phoneEl.addEventListener('input', updatePhoneHint);
  countryEl.addEventListener('change', updatePhoneHint);
  radios.forEach((r) => r.addEventListener('change', updatePhoneHint));

  function showError(msg) {
    errorEl.textContent = msg;
    errorEl.classList.add('visible');
  }

  function clearError() {
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
  }

  function resetTurnstile() {
    turnstileToken = '';
    if (window.turnstile && turnstileWidgetId !== null) {
      window.turnstile.reset(turnstileWidgetId);
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();

    if (form.website && form.website.value.trim() !== '') {
      return;
    }

    const fullName = form.fullName.value.trim();
    const countryCode = countryEl.value;
    const phoneRaw = phoneEl.value.trim();
    const digits = phoneRaw.replace(/\D/g, '');
    const hasWhatsapp =
      form.querySelector(`input[name="hasWhatsapp-${containerId}"]:checked`)?.value === 'yes';
    const email = form.email.value.trim();

    if (fullName.length < 2 || fullName.length > 120) {
      showError('Por favor ingresa tu nombre completo (entre 2 y 120 caracteres).');
      form.fullName.focus();
      return;
    }

    if (digits.length < 7 || digits.length > 15) {
      showError('Ingresa un número de teléfono válido (entre 7 y 15 dígitos).');
      phoneEl.focus();
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError('El correo electrónico no tiene un formato válido.');
      form.email.focus();
      return;
    }

    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      showError('Completa la verificación de seguridad (Cloudflare) antes de enviar.');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Verificando y guardando...';

    try {
      const result = await submitPreRegistration({
        fullName,
        countryCode,
        phoneNumber: phoneRaw,
        hasWhatsapp,
        email,
        source,
        turnstileToken
      });

      form.style.display = 'none';
      const safeName = escapeHtml(result.fullName);
      const safePhone = escapeHtml(result.fullPhone);
      const safeEmail = result.email ? escapeHtml(result.email) : '';

      summaryEl.innerHTML = `
        Gracias, <strong>${safeName}</strong>. Registramos el número <strong>${safePhone}</strong>
        (${result.hasWhatsapp ? 'con WhatsApp' : 'sin WhatsApp'})${safeEmail ? ` y el correo <strong>${safeEmail}</strong>` : ''}.
      `;
      successBox.classList.add('visible');

      if (typeof window.fbq === 'function') {
        window.fbq('track', 'Lead', {
          content_name: 'Pre-Registro WolfAuction',
          content_category: source,
          value: 0.0,
          currency: 'USD'
        });
      }
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          event_category: 'pre_registration',
          event_label: source
        });
      }
    } catch (err) {
      showError(err.message || 'No pudimos completar tu registro. Intenta nuevamente.');
      resetTurnstile();
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Completar Pre-Registro';
    }
  });

  resetBtn.addEventListener('click', () => {
    form.reset();
    updatePhoneHint();
    resetTurnstile();
    successBox.classList.remove('visible');
    form.style.display = 'grid';
  });
}
