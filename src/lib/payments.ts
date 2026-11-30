import "server-only";
import type Stripe from "stripe";
import { Resend } from "resend";
import { invalidateAvailability } from "@/lib/availability";
import { KEY_NAMESPACE, addDirectBooking, findOverlaps, getRedis } from "@/lib/calendar";
import { formatEuro } from "@/lib/pricing";

/**
 * Réservation en ligne avec paiement de l'acompte (Stripe Checkout).
 * Désactivée tant que PAYMENTS_ENABLED !== "true" : en production, rien n'est visible
 * avant que le propriétaire ne l'active.
 */

export function isPaymentsEnabled(): boolean {
  return process.env.PAYMENTS_ENABLED === "true" && Boolean(process.env.STRIPE_SECRET_KEY);
}

/** Durée pendant laquelle les dates restent réservées pendant le paiement (minimum Stripe : 30 min). */
export const HOLD_MINUTES = 30;

const HOLDS_KEY = `${KEY_NAMESPACE}booking:holds`;
const PAID_PREFIX = `${KEY_NAMESPACE}booking:paid:`;

interface Hold {
  start: string;
  end: string;
  expiresAt: number;
}

/** Données transmises à Stripe et relues à la confirmation. */
export interface BookingMetadata {
  arrival: string;
  departure: string;
  guests: string;
  name: string;
  email: string;
  phone: string;
  total: string;
  deposit: string;
}

// ── Réservation temporaire des dates ───────────────────────────────────────

async function activeHolds(): Promise<(Hold & { id: string })[]> {
  const all = (await getRedis().hgetall<Record<string, Hold>>(HOLDS_KEY)) ?? {};
  const now = Date.now();
  const expired = Object.keys(all).filter((id) => all[id].expiresAt <= now);
  if (expired.length) await getRedis().hdel(HOLDS_KEY, ...expired);
  return Object.entries(all)
    .filter(([, hold]) => hold.expiresAt > now)
    .map(([id, hold]) => ({ id, ...hold }));
}

/** Vrai si [start, end) est libre : ni réservation, ni blocage importé, ni paiement en cours. */
export async function isStayAvailable(start: string, end: string): Promise<boolean> {
  const [overlaps, holds] = await Promise.all([findOverlaps(start, end), activeHolds()]);
  return overlaps.length === 0 && !holds.some((hold) => hold.start < end && start < hold.end);
}

export async function addHold(sessionId: string, start: string, end: string, expiresAt: number): Promise<void> {
  await getRedis().hset(HOLDS_KEY, { [sessionId]: { start, end, expiresAt } satisfies Hold });
}

export async function removeHold(sessionId: string): Promise<void> {
  await getRedis().hdel(HOLDS_KEY, sessionId);
}

// ── Confirmation après paiement ────────────────────────────────────────────

/**
 * Enregistre la réservation d'une session Stripe payée. Idempotent : appelé à la fois par le
 * webhook et par la page de confirmation, il ne crée la réservation (et n'envoie les emails)
 * qu'une seule fois.
 */
export async function finalizePaidSession(session: Stripe.Checkout.Session): Promise<"created" | "already" | "unpaid"> {
  if (session.payment_status !== "paid") return "unpaid";
  const meta = session.metadata as unknown as BookingMetadata | null;
  if (!meta?.arrival || !meta.departure) throw new Error(`Session ${session.id} sans dates.`);

  const first = await getRedis().set(PAID_PREFIX + session.id, Date.now(), { nx: true, ex: 400 * 86_400 });
  if (first === null) return "already";

  const paid = formatEuro((session.amount_total ?? 0) / 100);
  try {
    await addDirectBooking({
      start: meta.arrival,
      end: meta.departure,
      note: `Payé en ligne · ${meta.name} · ${meta.guests} pers. · acompte ${paid} / ${formatEuro(Number(meta.total))}`.slice(0, 200),
    });
  } catch (error) {
    // Libère le verrou pour que le webhook (que Stripe renvoie) puisse réessayer.
    await getRedis().del(PAID_PREFIX + session.id);
    throw error;
  }
  await removeHold(session.id);
  invalidateAvailability();
  await sendBookingEmails(meta, paid, session.id).catch((error) => console.error("[payments] emails :", error));
  return "created";
}

const dayFormatter = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const formatDay = (day: string) => dayFormatter.format(new Date(`${day}T00:00:00Z`));

async function sendBookingEmails(meta: BookingMetadata, paid: string, sessionId: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const owner = process.env.CONTACT_EMAIL;
  if (!apiKey || !from || !owner) return;
  const resend = new Resend(apiKey);
  const stay = `du ${formatDay(meta.arrival)} au ${formatDay(meta.departure)}`;
  const balance = formatEuro(Number(meta.total) - Number(meta.deposit));
  const test = KEY_NAMESPACE ? "[TEST] " : "";

  const ownerResult = await resend.emails.send({
    from,
    to: owner,
    replyTo: meta.email,
    subject: `${test}Nouvelle réservation payée — ${meta.name}`,
    text: [
      `Réservation confirmée et acompte payé en ligne.`,
      ``,
      `Séjour    : ${stay}`,
      `Voyageurs : ${meta.guests}`,
      `Nom       : ${meta.name}`,
      `Email     : ${meta.email}`,
      `Téléphone : ${meta.phone || "—"}`,
      ``,
      `Acompte payé : ${paid}`,
      `Total séjour : ${formatEuro(Number(meta.total))} (ménage inclus, taxe de séjour en sus)`,
      `Solde restant : ${balance}`,
      ``,
      `Les dates sont bloquées dans le calendrier du site et transmises à SuperHote.`,
      `Référence Stripe : ${sessionId}`,
    ].join("\n"),
  });
  if (ownerResult.error) console.error("[payments] email propriétaire :", ownerResult.error);

  const guestResult = await resend.emails.send({
    from,
    to: meta.email,
    subject: `${test}Votre réservation au Chalet Jaïa est confirmée`,
    text: [
      `Bonjour ${meta.name},`,
      ``,
      `Merci ! Votre réservation au Chalet Jaïa ${stay} est confirmée.`,
      ``,
      `Acompte réglé : ${paid}`,
      `Solde à régler : ${balance}, 30 jours avant votre arrivée (taxe de séjour en sus).`,
      ``,
      `Arrivée dès 16 h, départ à 10 h. Nous reviendrons vers vous avant votre séjour avec toutes les informations pratiques.`,
      ``,
      `À très bientôt à Gérardmer,`,
      `Chalet Jaïa`,
    ].join("\n"),
  });
  if (guestResult.error) console.error("[payments] email voyageur :", guestResult.error);
}
