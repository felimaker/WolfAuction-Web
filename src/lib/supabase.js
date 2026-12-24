const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('WolfAuction: Faltan variables VITE_SUPABASE_URL o VITE_SUPABASE_PUBLISHABLE_KEY en .env');
}

export async function submitPreRegistration({
  fullName,
  countryCode,
  phoneNumber,
  hasWhatsapp,
  email,
  source = 'index',
  turnstileToken
}) {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('La conexión con el servidor no está configurada.');
  }

  const cleanEmail = email?.trim() ? email.trim().toLowerCase() : null;

  const response = await fetch(`${supabaseUrl}/functions/v1/register-preregistration`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: supabaseKey
    },
    body: JSON.stringify({
      fullName: fullName.trim(),
      countryCode,
      phoneNumber: phoneNumber.trim(),
      hasWhatsapp: Boolean(hasWhatsapp),
      email: cleanEmail,
      source,
      turnstileToken
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'No se pudo guardar el pre-registro.');
  }

  return {
    fullName: fullName.trim(),
    fullPhone: `${countryCode} ${phoneNumber.trim()}`,
    hasWhatsapp: Boolean(hasWhatsapp),
    email: cleanEmail
  };
}
