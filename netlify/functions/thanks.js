import { connectLambda, getStore } from "@netlify/blobs";

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_IP = 3;
const MAX_PER_DAY = 15;
const MAX_BODY = 2000;
const PRODUCTION_ORIGIN = "https://diegobottegoni.github.io";

function header(event, name) {
  const headers = event.headers ?? {};
  const value = headers[name] ?? headers[name.toLowerCase()];
  return typeof value === "string" ? value : "";
}

function allowedOrigin(origin) {
  if (!origin) return "";
  if (origin === PRODUCTION_ORIGIN) return origin;

  let url;
  try {
    url = new URL(origin);
  } catch {
    return "";
  }

  const local =
    url.protocol === "http:" &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1");
  if (local) return origin;

  const site = (process.env.URL ?? "").replace(/\/$/, "");
  const preview = (process.env.DEPLOY_PRIME_URL ?? "").replace(/\/$/, "");
  if (site && origin === site) return origin;
  if (preview && origin === preview) return origin;
  return "";
}

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
    "Cache-Control": "no-store",
  };
}

function json(status, body, origin) {
  return {
    statusCode: status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      ...(origin ? corsHeaders(origin) : {}),
    },
    body: JSON.stringify(body),
  };
}

function cleanName(value) {
  if (typeof value !== "string") return "";
  const name = value.replace(/[\u0000-\u001F\u007F]/g, "").trim().replace(/\s+/g, " ");
  if (name.length < 1 || name.length > 80) return "";
  return name;
}

function cleanEmail(value) {
  if (typeof value !== "string") return "";
  const email = value.trim();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "";
  return email;
}

function cleanLang(value) {
  if (typeof value !== "string") return "";
  const lang = value.toLowerCase();
  if (lang.startsWith("es")) return "es";
  if (lang.startsWith("en")) return "en";
  return "";
}

async function reserveSend(event, ip) {
  connectLambda(event);
  const store = getStore("thanks-rate");
  const now = Date.now();
  const ipKey = `ip:${ip}`;
  const previous = await store.get(ipKey, { type: "json" });
  const hits = Array.isArray(previous)
    ? previous.filter((stamp) => typeof stamp === "number" && now - stamp < WINDOW_MS)
    : [];
  if (hits.length >= MAX_PER_IP) return false;

  const dayKey = `day:${new Date().toISOString().slice(0, 10)}`;
  const dayCount = await store.get(dayKey, { type: "json" });
  const count = typeof dayCount === "number" ? dayCount : 0;
  if (count >= MAX_PER_DAY) return false;

  hits.push(now);
  await store.setJSON(ipKey, hits);
  await store.setJSON(dayKey, count + 1);
  return true;
}

export async function handler(event) {
  const origin = allowedOrigin(header(event, "origin"));

  if (event.httpMethod === "OPTIONS") {
    if (!origin) return { statusCode: 403, headers: { "Cache-Control": "no-store" }, body: "" };
    return { statusCode: 204, headers: corsHeaders(origin), body: "" };
  }

  if (event.httpMethod !== "POST") {
    return json(405, { ok: false }, origin);
  }

  if (!origin) return json(403, { ok: false });

  if ((event.body ?? "").length > MAX_BODY) {
    return json(400, { ok: false }, origin);
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "");
  } catch {
    return json(400, { ok: false }, origin);
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return json(400, { ok: false }, origin);
  }

  if (typeof payload._honey === "string" && payload._honey.length > 0) {
    return json(200, { ok: true }, origin);
  }

  const name = cleanName(payload.name);
  const email = cleanEmail(payload.email);
  const lang = cleanLang(payload.lang);
  if (!name || !email || !lang) {
    return json(400, { ok: false }, origin);
  }

  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;
  if (!serviceId || !templateId || !publicKey || !privateKey) {
    console.error("Thanks function is missing EmailJS configuration");
    return json(503, { ok: false }, origin);
  }

  const ip = header(event, "x-nf-client-connection-ip") || "unknown";

  try {
    const allowed = await reserveSend(event, ip);
    if (!allowed) return json(429, { ok: false }, origin);
  } catch (error) {
    console.error("Thanks rate limit unavailable");
    console.error(error);
    return json(503, { ok: false }, origin);
  }

  try {
    const sent = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        accessToken: privateKey,
        template_params: {
          name,
          email,
          es: lang === "es" ? "si" : "",
          en: lang === "en" ? "si" : "",
        },
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!sent.ok) {
      const detail = await sent.text();
      console.error("EmailJS rejected the thanks email", sent.status, detail.slice(0, 300));
      return json(502, { ok: false }, origin);
    }
  } catch (error) {
    console.error("Thanks email failed");
    console.error(error);
    return json(502, { ok: false }, origin);
  }

  return json(200, { ok: true }, origin);
}
