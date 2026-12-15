import '../styles/main.css';
import { mountChrome } from '../components/chrome.js';
import { mountPreRegisterForm } from '../components/preregister-form.js';

mountChrome({ active: 'index', previewMode: true });

mountPreRegisterForm('index-preregister', {
  source: 'index-previa',
  title: 'Pre-Inscripción Prioritaria',
  subtitle:
    'Asegura tu lugar antes de la apertura oficial. Si abrimos cupos antes de los 2 meses, te avisaremos primero por WhatsApp o teléfono.'
});

// Countdown hacia la apertura oficial (2 meses desde el lanzamiento de la previa)
const TARGET_DATE = new Date('2027-02-15T20:00:00-05:00').getTime();

function updateCountdown() {
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-mins');
  const secsEl = document.getElementById('cd-secs');
  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  const now = Date.now();
  const diff = Math.max(0, TARGET_DATE - now);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  daysEl.textContent = String(days).padStart(2, '0');
  hoursEl.textContent = String(hours).padStart(2, '0');
  minsEl.textContent = String(mins).padStart(2, '0');
  secsEl.textContent = String(secs).padStart(2, '0');
}

updateCountdown();
setInterval(updateCountdown, 1000);
