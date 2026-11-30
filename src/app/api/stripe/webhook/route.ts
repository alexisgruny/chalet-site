import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { finalizePaidSession, removeHold } from "@/lib/payments";
import { getStripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

/**
 * Webhook Stripe (événements checkout.session.*). Signature vérifiée avec STRIPE_WEBHOOK_SECRET.
 * Filet de sécurité : la page de confirmation enregistre aussi la réservation si le voyageur y revient.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) return NextResponse.json({ error: "Webhook non configuré." }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(await request.text(), signature, secret);
  } catch (error) {
    console.error("[stripe/webhook] signature invalide :", error);
    return NextResponse.json({ error: "Signature invalide." }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await finalizePaidSession(event.data.object);
        break;
      case "checkout.session.expired":
      case "checkout.session.async_payment_failed":
        await removeHold(event.data.object.id);
        break;
    }
  } catch (error) {
    console.error("[stripe/webhook]", event.type, error);
    // 500 : Stripe renverra l'événement plus tard.
    return NextResponse.json({ error: "Traitement impossible." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
