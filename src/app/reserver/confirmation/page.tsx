import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle, Clock } from "lucide-react";
import { finalizePaidSession, isPaymentsEnabled, type BookingMetadata } from "@/lib/payments";
import { formatEuro } from "@/lib/pricing";
import { getStripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export const metadata = { title: "Réservation", robots: { index: false } };

const dayFormatter = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const formatDay = (day: string) => dayFormatter.format(new Date(`${day}T00:00:00Z`));

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!isPaymentsEnabled()) notFound();
  const { session_id: sessionId } = await searchParams;
  if (typeof sessionId !== "string" || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) notFound();

  let paid = false;
  let meta: BookingMetadata | null = null;
  let amount = 0;
  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    meta = session.metadata as unknown as BookingMetadata;
    amount = (session.amount_total ?? 0) / 100;
    // Enregistre la réservation si le webhook ne l'a pas encore fait (idempotent).
    paid = (await finalizePaidSession(session)) !== "unpaid";
  } catch (error) {
    console.error("[reserver/confirmation]", error);
  }

  return (
    <section className="section-beige min-h-[60vh]" data-footer-tone="green">
      <div className="container-section flex justify-center">
        <div className="card w-full max-w-xl space-y-4 text-center">
          {paid && meta ? (
            <>
              <CheckCircle className="mx-auto h-12 w-12 text-[#3a4b3c]" />
              <h1 className="text-2xl md:text-3xl font-bold text-[#3a4b3c]">Réservation confirmée</h1>
              <p className="text-body-sm">
                Merci {meta.name} ! Votre séjour du <strong>{formatDay(meta.arrival)}</strong> au{" "}
                <strong>{formatDay(meta.departure)}</strong> est réservé.
              </p>
              <p className="text-body-sm">
                Acompte réglé : <strong>{formatEuro(amount)}</strong>. Un email de confirmation vous a été envoyé à{" "}
                {meta.email}.
              </p>
            </>
          ) : (
            <>
              <Clock className="mx-auto h-12 w-12 text-[#3a4b3c]/60" />
              <h1 className="text-2xl md:text-3xl font-bold text-[#3a4b3c]">Paiement non finalisé</h1>
              <p className="text-body-sm">
                Nous n&apos;avons pas encore reçu la confirmation de votre paiement. Si vous avez été débité, vous recevrez
                un email de confirmation sous peu ; sinon, vous pouvez reprendre votre réservation.
              </p>
              <Link href="/reserver" className="btn-primary">
                Reprendre ma réservation
              </Link>
            </>
          )}
          <Link href="/" className="block text-sm font-semibold text-[#3a4b3c] hover:underline">
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </section>
  );
}
