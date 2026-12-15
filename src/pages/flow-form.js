import '../styles/main.css';
import { mountChrome } from '../components/chrome.js';
import { mountPreRegisterForm } from '../components/preregister-form.js';

mountChrome({ active: 'form' });
mountPreRegisterForm('flow-preregister', {
  source: 'flow-form',
  title: 'Pre-Registro WolfAuction',
  subtitle: 'Completa tus datos en segundos: nombre, teléfono, verificación de WhatsApp y correo opcional.'
});
