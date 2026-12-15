import '../styles/main.css';
import { mountChrome } from '../components/chrome.js';
import { mountPreRegisterForm } from '../components/preregister-form.js';

mountChrome({ active: 'index' });
mountPreRegisterForm('index-preregister', {
  source: 'index',
  title: 'Pre-Registro Rápido',
  subtitle: 'Déjanos tu nombre, teléfono y confirma si tienes WhatsApp para recibir acceso previo a nuestros eventos y cupos.'
});
