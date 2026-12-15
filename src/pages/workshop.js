import '../styles/main.css';
import { mountChrome } from '../components/chrome.js';
import { mountPreRegisterForm } from '../components/preregister-form.js';

mountChrome({ active: 'workshop' });
mountPreRegisterForm('workshop-preregister', {
  source: 'workshop',
  title: 'Reserva tu Cupo al Workshop',
  subtitle: 'Ingresa tu nombre, teléfono y confirma si tienes WhatsApp para enviarte el enlace de acceso.'
});
