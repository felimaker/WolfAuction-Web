import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface RegisterPayload {
  fullName?: string;
  countryCode?: string;
  phoneNumber?: string;
  hasWhatsapp?: boolean;
  email?: string | null;
  source?: string;
  turnstileToken?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Método no permitido." }), {
      status: 405,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  try {
    const body: RegisterPayload = await req.json();

    const turnstileSecret = Deno.env.get("TURNSTILE_SECRET_KEY");
    if (!turnstileSecret) {
      throw new Error("Configuración de Turnstile incompleta en el servidor.");
    }

    const token = (body.turnstileToken || "").trim();
    if (!token) {
      return new Response(
        JSON.stringify({ error: "Completa la verificación de seguridad antes de enviar." }),
        { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const verifyForm = new URLSearchParams({
      secret: turnstileSecret,
      response: token,
    });
    if (clientIp) {
      verifyForm.set("remoteip", clientIp);
    }

    const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: verifyForm,
    });
    const verifyData = await verifyRes.json();

    if (!verifyData.success) {
      return new Response(
        JSON.stringify({ error: "No pudimos validar la verificación anti-bots. Intenta de nuevo." }),
        { status: 403, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const fullName = (body.fullName || "").trim();
    const countryCode = (body.countryCode || "+1").trim();
    const phoneDigits = (body.phoneNumber || "").replace(/\D/g, "");
    const hasWhatsapp = Boolean(body.hasWhatsapp);
    const cleanEmail = body.email?.trim() ? body.email.trim().toLowerCase() : null;
    const source = (body.source || "index").trim().slice(0, 40);

    if (fullName.length < 2 || fullName.length > 120) {
      return new Response(
        JSON.stringify({ error: "El nombre debe tener entre 2 y 120 caracteres." }),
        { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    if (!/^\+\d{1,4}$/.test(countryCode)) {
      return new Response(
        JSON.stringify({ error: "Código de país inválido." }),
        { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      return new Response(
        JSON.stringify({ error: "El número de teléfono debe tener entre 7 y 15 dígitos." }),
        { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    if (cleanEmail && (cleanEmail.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail))) {
      return new Response(
        JSON.stringify({ error: "El correo electrónico no tiene un formato válido." }),
        { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error("Configuración interna de Supabase incompleta.");
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { error: insertError } = await adminClient.from("pre_registrations").insert([
      {
        full_name: fullName,
        phone_country_code: countryCode,
        phone_number: phoneDigits,
        has_whatsapp: hasWhatsapp,
        email: cleanEmail,
        source,
      },
    ]);

    if (insertError) {
      throw new Error(insertError.message || "Error al guardar el pre-registro.");
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error interno";
    console.error("register-preregistration error:", message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }
});
