import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { getRedis, isIsoDate } from "@/lib/calendar";
import { getPricing } from "@/lib/content";
import { parisToday } from "@/lib/icalImport";
import { HOLD_MINUTES, addHold, isPaymentsEnabled, isStayAvailable, type BookingMetadata } from "@/lib/payments";
import { formatEuro, quoteStay } from "@/lib/pricing";
import { getStripe } from "@/lib/stripe";
import { MIN_NIGHTS, nightsBetween } from "@/lib/stayRange";

export const dynamic = "force-dynamic";

const MAX_NIGHTS = 28;
const MAX_GUESTS = 6;
const RATE_LIMIT = 10;
const RATE_WINDOW_S = 10 * 60;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

const dayFormatter = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const formatDay = (day: string) => dayFormatter.format(new Date(`${day}T00:00:00Z`));

/** Crée une session Stripe Checkout pour l'acompte d'un séjour, après revérification du prix et des dates. */
export async function POST(request: NextRequest) {
  if (!isPaymentsEnabled()) return bad("La réservation en ligne n'est pas disponible.", 404);

  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue";
  try {
    const rateKey = `checkout:rate:${ip}`;
    const attempts = await getRedis().incr(rateKey);
    if (attempts === 1) await getRedis().expire(rateKey, RATE_WINDOW_S);
    if (attempts > RATE_LIMIT) return bad("Trop de tentatives, réessayez dans quelques minutes.", 429);
  } catch (error) {
    console.error("[checkout] limite de tentatives :", error);
    return bad("La réservation en ligne est momentanément indisponible.", 503);
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return bad("Requête invalide.");
  }

  const { arrival, departure, acceptTerms } = body;
  const name = String(body.name ?? "").trim().slice(0, 100);
  const email = String(body.email ?? "").trim().slice(0, 200);
  const phone = String(body.phone ?? "").trim().slice(0, 30);
  const guests = Number(body.guests);

  if (!isIsoDate(arrival) || !isIsoDate(departure)) return bad("Choisissez vos dates d'arrivée et de départ.");
  if (arrival < parisToday()) return bad("La date d'arrivée est passée.");
  const nights = nightsBetween(arrival, departure);
  if (nights < MIN_NIGHTS) return bad(`Le séjour doit faire au moins ${MIN_NIGHTS} nuits.`);
  if (nights > MAX_NIGHTS) return bad(`Pour un séjour de plus de ${MAX_NIGHTS} nuits, contactez-nous.`);
  if (!Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS) return bad(`De 1 à ${MAX_GUESTS} voyageurs.`);
  if (!name) return bad("Indiquez votre nom.");
  if (!EMAIL_RE.test(email)) return bad("Adresse email invalide.");
  if (acceptTerms !== true) return bad("Merci d'accepter les conditions de réservation.");

  try {
    if (!(await isStayAvailable(arrival, departure))) {
      return bad("Ces dates viennent d'être réservées. Choisissez d'autres dates.", 409);
    }

    // Le prix est toujours recalculé côté serveur, jamais repris du navigateur.
    const quote = quoteStay(await getPricing(), arrival, departure);
    if (quote.deposit < 1) return bad("Le montant de l'acompte est invalide : contactez-nous.", 500);

    const origin = request.nextUrl.origin;
    const expiresAt = Date.now() + HOLD_MINUTES * 60_000;
    const metadata: BookingMetadata = {
      arrival,
      departure,
      guests: String(guests),
      name,
      email,
      phone,
      total: String(quote.total),
      deposit: String(quote.deposit),
    };

    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      locale: "fr",
      customer_email: email,
      expires_at: Math.floor(expiresAt / 1000),
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: quote.deposit * 100,
            product_data: {
              name: `Acompte ${quote.depositPercent} % — Chalet Jaïa`,
              description: `Séjour du ${formatDay(arrival)} au ${formatDay(departure)} · ${nights} nuits · ${guests} voyageur${guests > 1 ? "s" : ""} · total ${formatEuro(quote.total)} (ménage inclus)`,
            },
          },
        },
      ],
      metadata: { ...metadata },
      payment_intent_data: { metadata: { ...metadata }, description: `Chalet Jaïa ${arrival} → ${departure}` },
      success_url: `${origin}/reserver/confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/reserver?arrival=${arrival}&departure=${departure}&annule=1`,
    });

    await addHold(session.id, arrival, departure, expiresAt);
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("[checkout]", error);
    return bad("Le paiement n'a pas pu être lancé. Réessayez ou contactez-nous.", 500);
  }
}
