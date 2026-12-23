import { NextRequest, NextResponse } from "next/server";
import { isIP } from "node:net";
import { Resend } from "resend";
import type { Lang, Translations } from "@/lib/i18n";

// Process-local rate limiting is best-effort; use shared storage when scaling instances.
const rateMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 3;
const RATE_WINDOW = 60_000;
const MAX_RATE_LIMIT_ENTRIES = 10_000;
const MAX_REQUEST_BYTES = 16 * 1024;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);

  if (!entry || now > entry.resetAt) {
    if (rateMap.size >= MAX_RATE_LIMIT_ENTRIES) {
      for (const [key, value] of rateMap) {
        if (now > value.resetAt) rateMap.delete(key);
      }
      if (rateMap.size >= MAX_RATE_LIMIT_ENTRIES) return true;
    }

    rateMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW });
    return false;
  }

  if (entry.count >= RATE_LIMIT) return true;

  entry.count++;
  return false;
}

// ── Textes renvoyés au visiteur ────────────────────────────────────────────
const MESSAGES = {
  fr: {
    invalidForm: "Le formulaire est invalide.",
    nameRequired: "Le nom est requis.",
    emailRequired: "L'email est requis.",
    emailInvalid: "Email invalide.",
    messageRequired: "Le message est requis.",
    nameTooLong: "Nom trop long.",
    emailTooLong: "Email trop long.",
    phoneTooLong: "Téléphone trop long.",
    messageTooLong: "Message trop long (3 000 caractères max).",
    arrivalInvalid: "Date d'arrivée invalide.",
    departureInvalid: "Date de départ invalide.",
    datesOrder: "La date de départ doit être après la date d'arrivée.",
    guestsInvalid: "Le nombre de voyageurs doit être compris entre 1 et 6.",
    rateLimited: "Trop de tentatives. Réessayez dans une minute.",
    tooLarge: "Le formulaire est trop volumineux.",
    badFormat: "Le format de la requête est invalide.",
    badJson: "La requête JSON est invalide.",
    serverConfig: "Erreur de configuration serveur.",
    sendFailed: "Erreur lors de l'envoi. Réessayez plus tard.",
    sent: "Message envoyé avec succès.",
  },
  en: {
    invalidForm: "The form is not valid.",
    nameRequired: "Please enter your name.",
    emailRequired: "Please enter your email address.",
    emailInvalid: "This email address is not valid.",
    messageRequired: "Please enter a message.",
    nameTooLong: "Your name is too long.",
    emailTooLong: "Your email address is too long.",
    phoneTooLong: "Your phone number is too long.",
    messageTooLong: "Your message is too long (3,000 characters max).",
    arrivalInvalid: "The arrival date is not valid.",
    departureInvalid: "The departure date is not valid.",
    datesOrder: "The departure date must be after the arrival date.",
    guestsInvalid: "The number of guests must be between 1 and 6.",
    rateLimited: "Too many attempts. Please try again in a minute.",
    tooLarge: "The form is too large.",
    badFormat: "The request format is not valid.",
    badJson: "The request is not valid JSON.",
    serverConfig: "Server configuration error.",
    sendFailed: "Your message could not be sent. Please try again later.",
    sent: "Your message has been sent.",
  },
} satisfies Translations<Record<string, string>>;

type Messages = Record<keyof (typeof MESSAGES)["fr"], string>;

// ── Types ──────────────────────────────────────────────────────────────────
interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  arrival?: string;
  departure?: string;
  guests?: string;
  message: string;
}

function validate(data: unknown, messages: Messages): { payload?: ContactPayload; error?: string } {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { error: messages.invalidForm };
  }

  const fields = data as Record<string, unknown>;
  const stringFields = ["name", "email", "phone", "arrival", "departure", "guests", "message"];
  for (const field of stringFields) {
    const value = fields[field];
    if (value !== undefined && typeof value !== "string") {
      return { error: messages.invalidForm };
    }
  }

  const name = (fields.name as string | undefined)?.trim() ?? "";
  const email = (fields.email as string | undefined)?.trim() ?? "";
  const message = (fields.message as string | undefined)?.trim() ?? "";
  const phone = (fields.phone as string | undefined)?.trim() || undefined;
  const arrival = (fields.arrival as string | undefined)?.trim() || undefined;
  const departure = (fields.departure as string | undefined)?.trim() || undefined;
  const guests = (fields.guests as string | undefined)?.trim() || undefined;

  if (!name) return { error: messages.nameRequired };
  if (!email) return { error: messages.emailRequired };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: messages.emailInvalid };
  if (!message) return { error: messages.messageRequired };
  if (name.length > 100) return { error: messages.nameTooLong };
  if (email.length > 254) return { error: messages.emailTooLong };
  if (phone && phone.length > 30) return { error: messages.phoneTooLong };
  if (message.length > 3000) return { error: messages.messageTooLong };

  if (arrival && !isCalendarDate(arrival)) return { error: messages.arrivalInvalid };
  if (departure && !isCalendarDate(departure)) return { error: messages.departureInvalid };
  if (arrival && departure && departure <= arrival) {
    return { error: messages.datesOrder };
  }
  if (guests && !/^[1-6]$/.test(guests)) {
    return { error: messages.guestsInvalid };
  }

  return { payload: { name, email, phone, arrival, departure, guests, message } };
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

async function readRequestBody(
  req: NextRequest,
): Promise<{ text: string; tooLarge: boolean }> {
  const reader = req.body?.getReader();
  if (!reader) return { text: "", tooLarge: false };

  const chunks: Uint8Array[] = [];
  let byteLength = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      byteLength += value.byteLength;
      if (byteLength > MAX_REQUEST_BYTES) {
        await reader.cancel();
        return { text: "", tooLarge: true };
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(byteLength);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { text: new TextDecoder("utf-8", { fatal: true }).decode(bytes), tooLarge: false };
}

export async function POST(req: NextRequest) {
  // Langue dans l'URL plutôt que dans le corps : elle est connue même si le formulaire est illisible.
  const lang: Lang = req.nextUrl.searchParams.get("lang") === "en" ? "en" : "fr";
  const messages: Messages = MESSAGES[lang];

  const forwardedIp = req.headers.get("x-real-ip")?.trim();
  const ip = forwardedIp && isIP(forwardedIp) ? forwardedIp : "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { success: false, message: messages.rateLimited },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  const contentLength = Number(req.headers.get("content-length") ?? 0);
  if (contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json(
      { success: false, message: messages.tooLarge },
      { status: 413 }
    );
  }

  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json(
      { success: false, message: messages.badFormat },
      { status: 415 }
    );
  }

  let body: unknown;
  try {
    const requestBody = await readRequestBody(req);
    if (requestBody.tooLarge) {
      return NextResponse.json(
        { success: false, message: messages.tooLarge },
        { status: 413 }
      );
    }
    body = JSON.parse(requestBody.text);
  } catch {
    return NextResponse.json(
      { success: false, message: messages.badJson },
      { status: 400 }
    );
  }

  const validation = validate(body, messages);
  if (validation.error || !validation.payload) {
    return NextResponse.json(
      { success: false, message: validation.error ?? messages.invalidForm },
      { status: 400 }
    );
  }
  const payload = validation.payload;

  const apiKey = process.env.RESEND_API_KEY;
  const contactEmail = process.env.CONTACT_EMAIL;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !contactEmail || !fromEmail) {
    console.error("Missing env: RESEND_API_KEY, CONTACT_EMAIL, or RESEND_FROM_EMAIL");
    return NextResponse.json(
      { success: false, message: messages.serverConfig },
      { status: 500 }
    );
  }

  try {
    const resend = new Resend(apiKey);
    const { error: sendError } = await resend.emails.send({
      from: fromEmail,
      to: contactEmail,
      replyTo: payload.email,
      subject: `Nouvelle demande de ${payload.name.replace(/[\r\n]+/g, " ")}`,
      text: buildEmailText(payload, lang),
    });
    if (sendError) {
      console.error("Erreur envoi email :", sendError);
      return NextResponse.json(
        { success: false, message: messages.sendFailed },
        { status: 500 }
      );
    }

    try {
      const { error: confirmationError } = await resend.emails.send({
        from: fromEmail,
        to: payload.email,
        ...buildConfirmation(payload.name, lang),
      });
      if (confirmationError) {
        console.error("Erreur email confirmation :", confirmationError);
      }
    } catch (confirmationError) {
      console.error("Erreur email confirmation :", confirmationError);
    }
  } catch (err) {
    console.error("Erreur envoi email :", err);
    return NextResponse.json(
      { success: false, message: messages.sendFailed },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, message: messages.sent });
}

// ── Helper ─────────────────────────────────────────────────────────────────
/** Email au propriétaire, toujours en français. */
function buildEmailText(data: ContactPayload, lang: Lang): string {
  return [
    `Nom      : ${data.name}`,
    `Email    : ${data.email}`,
    data.phone     ? `Téléphone: ${data.phone}`    : null,
    data.arrival   ? `Arrivée  : ${data.arrival}`  : null,
    data.departure ? `Départ   : ${data.departure}` : null,
    data.guests    ? `Voyageurs: ${data.guests}`   : null,
    lang === "en"  ? "Langue   : anglais (demande envoyée depuis la version anglaise du site)" : null,
    "",
    `Message  :\n${data.message}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function buildConfirmation(name: string, lang: Lang): { subject: string; text: string } {
  if (lang === "en") {
    return {
      subject: "We have received your message — Chalet Jaïa",
      text: [
        `Hello ${name},`,
        "",
        "We have received your message and will reply within 24 hours.",
        "",
        "See you soon,",
        "The Chalet Jaïa team",
        "chaletjaia@gmail.com",
      ].join("\n"),
    };
  }

  const text = [
    `Bonjour ${name},`,
    "",
    "Nous avons bien reçu votre message et vous répondrons dans les 24 heures.",
    "",
    "À très bientôt,",
    "L'équipe Chalet Jaïa",
    "chaletjaia@gmail.com",
  ].join("\n");
  return { subject: "Nous avons bien reçu votre message — Chalet Jaïa", text };
}
