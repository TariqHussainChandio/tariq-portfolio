// Contact form handler: validates input, rate-limits per IP, stores the message,
// and emails a notification through Resend.
//
// Secrets (set in Supabase → Edge Functions → Secrets):
//   RESEND_API_KEY    – Resend API key (required for email; message is still stored without it)
//   CONTACT_TO_EMAIL  – inbox that receives notifications
//   CONTACT_FROM      – optional, e.g. "Portfolio <noreply@yourdomain.com>" once a domain is verified
//   ALLOWED_ORIGINS   – optional, comma-separated list, e.g. "https://yoursite.vercel.app,http://localhost:3000"
import { createClient } from "npm:@supabase/supabase-js@2";

const MAX_PER_HOUR = 3;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const allowedOrigins = (Deno.env.get("ALLOWED_ORIGINS") ?? "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

function corsHeaders(origin: string | null): HeadersInit {
  const allow =
    allowedOrigins.length === 0
      ? "*"
      : origin && allowedOrigins.includes(origin)
        ? origin
        : allowedOrigins[0];
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
}

function json(body: unknown, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), "Content-Type": "application/json" },
  });
}

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  );
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(origin) });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405, origin);

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400, origin);
  }

  // Honeypot: real users never fill this hidden field. Pretend success for bots.
  if (typeof payload.website === "string" && payload.website.trim() !== "") {
    return json({ ok: true }, 200, origin);
  }

  const name = String(payload.name ?? "").trim();
  const email = String(payload.email ?? "").trim();
  const subject = String(payload.subject ?? "").trim();
  const body = String(payload.message ?? "").trim();

  if (!name || name.length > 120) return json({ error: "Please enter your name." }, 400, origin);
  if (!EMAIL_RE.test(email) || email.length > 254)
    return json({ error: "Please enter a valid email." }, 400, origin);
  if (subject.length > 200) return json({ error: "Subject is too long." }, 400, origin);
  if (!body || body.length > 5000)
    return json({ error: "Message must be 1–5000 characters." }, 400, origin);

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  const ip =
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const ipHash = await sha256(`${ip}:${Deno.env.get("SUPABASE_URL")}`);

  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count, error: countError } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if (countError) {
    console.error("rate-limit query failed", countError);
    return json({ error: "Something went wrong. Please try again." }, 500, origin);
  }
  if ((count ?? 0) >= MAX_PER_HOUR) {
    return json({ error: "Too many messages. Please try again later." }, 429, origin);
  }

  const { error: insertError } = await supabase
    .from("messages")
    .insert({ name, email, subject: subject || null, body, ip_hash: ipHash });
  if (insertError) {
    console.error("insert failed", insertError);
    return json({ error: "Could not save your message. Please try again." }, 500, origin);
  }

  const resendKey = Deno.env.get("RESEND_API_KEY");
  const to = Deno.env.get("CONTACT_TO_EMAIL");
  if (resendKey && to) {
    const from = Deno.env.get("CONTACT_FROM") ?? "Portfolio <onboarding@resend.dev>";
    const html = `
      <h2>New portfolio message</h2>
      <p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>
      ${subject ? `<p><strong>Subject:</strong> ${escapeHtml(subject)}</p>` : ""}
      <p style="white-space:pre-wrap">${escapeHtml(body)}</p>`;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `Portfolio: ${subject || `message from ${name}`}`.slice(0, 200),
        html,
      }),
    });
    // The message is already stored, so an email failure is logged but not shown to the visitor.
    if (!res.ok) console.error("resend failed", res.status, await res.text());
  } else {
    console.warn("RESEND_API_KEY or CONTACT_TO_EMAIL not set; email notification skipped");
  }

  return json({ ok: true }, 200, origin);
});
