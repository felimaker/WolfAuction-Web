import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('WolfAuction: Faltan variables VITE_SUPABASE_URL o VITE_SUPABASE_PUBLISHABLE_KEY en .env');
}

export const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export async function submitPreRegistration({
  fullName,
  countryCode,
  phoneNumber,
  hasWhatsapp,
  email,
  source = 'index'
}) {
  if (!supabase) {
    throw new Error('La conexión con Supabase no está configurada.');
  }

  const cleanPhone = phoneNumber.replace(/\D/g, '');
  const cleanEmail = email?.trim() ? email.trim().toLowerCase() : null;

  const { error } = await supabase.from('pre_registrations').insert([
    {
      full_name: fullName.trim(),
      phone_country_code: countryCode,
      phone_number: cleanPhone,
      has_whatsapp: Boolean(hasWhatsapp),
      email: cleanEmail,
      source
    }
  ]);

  if (error) {
    throw new Error(error.message || 'Error al guardar el pre-registro.');
  }

  return {
    fullName: fullName.trim(),
    fullPhone: `${countryCode} ${phoneNumber.trim()}`,
    hasWhatsapp: Boolean(hasWhatsapp),
    email: cleanEmail
  };
}
