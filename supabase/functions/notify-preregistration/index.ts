import nodemailer from "npm:nodemailer@6.9.16";

interface PreRegistrationRecord {
  id?: string;
  full_name: string;
  phone_country_code: string;
  phone_number: string;
  has_whatsapp: boolean;
  email: string | null;
  source: string | null;
  created_at?: string;
}

interface WebhookPayload {
  type?: string;
  table?: string;
  schema?: string;
  record?: PreRegistrationRecord;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const expectedSecret = Deno.env.get("WEBHOOK_SECRET");
  const providedSecret = req.headers.get("x-webhook-secret");
  if (!expectedSecret || providedSecret !== expectedSecret) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const payload: WebhookPayload = await req.json();
    const record = payload.record;

    if (
      !payload ||
      payload.type !== "INSERT" ||
      payload.table !== "pre_registrations" ||
      !record ||
      !record.full_name ||
      !record.phone_number
    ) {
      return new Response(JSON.stringify({ message: "Ignored: invalid event or record" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const gmailUser = Deno.env.get("GMAIL_USER");
    const gmailPass = Deno.env.get("GOOGLE_PASS");
    const notifyTo = Deno.env.get("NOTIFY_TO_EMAIL");

    if (!gmailUser || !gmailPass || !notifyTo) {
      throw new Error("Missing required mail environment secrets.");
    }

    const fullPhone = `${record.phone_country_code || "+1"} ${record.phone_number}`;
    const digitsOnly = `${record.phone_country_code || ""}${record.phone_number}`.replace(/\D/g, "");
    const waLink = `https://wa.me/${digitsOnly}`;
    const safeName = escapeHtml(record.full_name);
    const safePhone = escapeHtml(fullPhone);
    const safeEmail = record.email ? escapeHtml(record.email) : "No proporcionado";
    const safeSource = escapeHtml(record.source || "index");
    const hasWaText = record.has_whatsapp ? "Sí, tiene WhatsApp" : "No, solo teléfono / SMS";

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:20px;background:#0c1016;color:#edf2f8;border-radius:12px;border:1px solid #1f2a3a;">
        <h2 style="margin:0 0 12px;color:#28c0ff;">Nuevo Pre-Registro en WolfAuction</h2>
        <p style="margin:0 0 16px;color:#9aa7b8;">Se ha guardado un nuevo interesado en la base de datos:</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr>
            <td style="padding:8px 0;color:#9aa7b8;width:140px;"><strong>Nombre:</strong></td>
            <td style="padding:8px 0;color:#ffffff;">${safeName}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#9aa7b8;"><strong>Teléfono:</strong></td>
            <td style="padding:8px 0;color:#ffffff;">${safePhone}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#9aa7b8;"><strong>WhatsApp:</strong></td>
            <td style="padding:8px 0;color:${record.has_whatsapp ? "#25d366" : "#ffd166"};"><strong>${hasWaText}</strong></td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#9aa7b8;"><strong>Email:</strong></td>
            <td style="padding:8px 0;color:#ffffff;">${safeEmail}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#9aa7b8;"><strong>Origen:</strong></td>
            <td style="padding:8px 0;color:#ffffff;">${safeSource}</td>
          </tr>
        </table>
        ${
          record.has_whatsapp && digitsOnly
            ? `<div style="margin-top:20px;">
                 <a href="${waLink}" style="display:inline-block;padding:10px 18px;background:#25d366;color:#04150d;text-decoration:none;font-weight:bold;border-radius:8px;">
                   Abrir chat en WhatsApp
                 </a>
               </div>`
            : ""
        }
      </div>
    `;

    const text = [
      "Nuevo Pre-Registro en WolfAuction",
      `Nombre: ${record.full_name}`,
      `Teléfono: ${fullPhone}`,
      `WhatsApp: ${hasWaText}`,
      `Email: ${record.email || "No proporcionado"}`,
      `Origen: ${record.source || "index"}`,
      record.has_whatsapp && digitsOnly ? `Link WhatsApp: ${waLink}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const cleanSubjectName = record.full_name.replace(/[\r\n]+/g, " ").trim();
    const info = await transporter.sendMail({
      from: `"WolfAuction Pre-Registro" <${gmailUser}>`,
      to: notifyTo,
      subject: `Nuevo pre-registro: ${cleanSubjectName} (${fullPhone})`,
      text,
      html,
    });

    return new Response(JSON.stringify({ ok: true, messageId: info.messageId }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("notify-preregistration error:", message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
