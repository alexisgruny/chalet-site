import { notFound } from "next/navigation";
import { getPublicAvailability } from "@/lib/availability";
import { getPricing } from "@/lib/content";
import { isPaymentsEnabled } from "@/lib/payments";
import { createPageMetadata } from "@/lib/seo";
import CheckoutForm from "./checkoutForm";

export const dynamic = "force-dynamic";

export const metadata = createPageMetadata({
  title: "Réserver en ligne",
  description: "Réservez le Chalet Jaïa à Gérardmer en ligne : choisissez vos dates et réglez l'acompte de façon sécurisée.",
  path: "/reserver",
});

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export default async function ReserverPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!isPaymentsEnabled()) notFound();

  const { arrival, departure, annule } = await searchParams;
  const [availability, pricing] = await Promise.all([getPublicAvailability(), getPricing()]);
  const initial =
    typeof arrival === "string" && typeof departure === "string" && ISO_DAY.test(arrival) && ISO_DAY.test(departure) && departure > arrival
      ? { arrival, departure }
      : undefined;

  return (
    <>
      <section className="section-green pt-20">
        <div className="container-section">
          <h1 className="text-3xl md:text-5xl font-bold text-white">Réserver en ligne</h1>
          <p className="mt-3 max-w-2xl text-white/80">
            Choisissez vos dates, vérifiez le prix et réglez l&apos;acompte en toute sécurité. Votre réservation est
            confirmée immédiatement.
          </p>
        </div>
      </section>

      {/* Footer vert : la page finit sur une section beige */}
      <section className="section-beige" data-footer-tone="green">
        <div className="container-section">
          {annule === "1" && (
            <p role="status" className="mb-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Paiement annulé : aucun montant n&apos;a été débité. Vous pouvez reprendre votre réservation ci-dessous.
            </p>
          )}
          {availability ? (
            <CheckoutForm ranges={availability.ranges} today={availability.today} pricing={pricing} initial={initial} />
          ) : (
            <div className="card text-body-sm">
              La réservation en ligne est momentanément indisponible. Contactez-nous pour réserver.
            </div>
          )}
        </div>
      </section>
    </>
  );
}
