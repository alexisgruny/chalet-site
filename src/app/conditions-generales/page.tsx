import { notFound } from "next/navigation";
import { getPricing } from "@/lib/content";
import { isPaymentsEnabled } from "@/lib/payments";
import { createPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = createPageMetadata({
  title: "Conditions générales de réservation",
  description: "Conditions générales de réservation et de paiement en ligne du Chalet Jaïa à Gérardmer.",
  path: "/conditions-generales",
});

/**
 * PROJET — reprend les conditions affichées sur /tarifs. À faire relire et valider par le
 * propriétaire (et idéalement un juriste) avant d'activer le paiement en production.
 */
export default async function ConditionsPage() {
  if (!isPaymentsEnabled()) notFound();
  const { depositPercent = 30 } = await getPricing();

  const sections: { title: string; body: string[] }[] = [
    {
      title: "1. Objet",
      body: [
        "Les présentes conditions régissent la location saisonnière du Chalet Jaïa (Gérardmer, Vosges), meublé de tourisme n° 88196 26 0134 G8, réservée directement sur ce site. Le loueur est identifié dans les mentions légales.",
      ],
    },
    {
      title: "2. Réservation et prix",
      body: [
        "Le prix affiché lors de la réservation comprend l'hébergement pour les dates choisies et le forfait ménage de fin de séjour. La taxe de séjour, due par personne et par nuit selon la réglementation en vigueur à Gérardmer, s'ajoute à ce prix.",
        "La durée minimale de séjour est de 2 nuits. Le chalet accueille 6 personnes au maximum.",
        "La réservation est ferme dès le paiement de l'acompte ; une confirmation est envoyée par email.",
      ],
    },
    {
      title: "3. Paiement",
      body: [
        `Un acompte de ${depositPercent} % du prix total est réglé en ligne, par carte bancaire, au moment de la réservation. Le paiement est traité par Stripe ; le loueur n'a jamais accès aux données de la carte.`,
        "Le solde est dû 30 jours avant la date d'arrivée.",
      ],
    },
    {
      title: "4. Dépôt de garantie",
      body: [
        "Un dépôt de garantie peut être demandé avant l'arrivée selon les modalités communiquées par le loueur. Il est restitué après l'état des lieux de sortie, déduction faite des éventuels dommages constatés.",
      ],
    },
    {
      title: "5. Annulation",
      body: [
        "Par le locataire : annulation sans frais jusqu'à 30 jours avant l'arrivée, l'acompte est alors remboursé. Au-delà, l'acompte reste acquis au loueur.",
        "En cas de séjour écourté, le prix de l'hébergement reste intégralement acquis au loueur.",
        "Par le loueur : les sommes versées sont intégralement remboursées.",
      ],
    },
    {
      title: "6. Droit de rétractation",
      body: [
        "Conformément à l'article L221-28 du Code de la consommation, le droit de rétractation ne s'applique pas aux prestations d'hébergement fournies à une date déterminée. Seules les conditions d'annulation ci-dessus s'appliquent.",
      ],
    },
    {
      title: "7. Séjour",
      body: [
        "Arrivée à partir de 16 h, départ avant 10 h. Les animaux ne sont pas acceptés. Le locataire s'engage à occuper les lieux paisiblement et à les restituer en bon état.",
      ],
    },
    {
      title: "8. Données personnelles",
      body: [
        "Les informations saisies lors de la réservation servent uniquement à la gestion du séjour. Voir la politique de confidentialité.",
      ],
    },
  ];

  return (
    <>
      <section className="section-green pt-20">
        <div className="container-section">
          <h1 className="text-3xl md:text-5xl font-bold text-white">Conditions générales de réservation</h1>
        </div>
      </section>

      <section className="bg-white text-[#3a4b3c] py-16">
        <div className="container-section max-w-3xl space-y-8">
          <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Document provisoire, en cours de validation par le propriétaire.
          </p>
          {sections.map(({ title, body }) => (
            <div key={title}>
              <h2 className="mb-2 text-lg font-bold">{title}</h2>
              {body.map((paragraph) => (
                <p key={paragraph.slice(0, 40)} className="text-body-sm mb-2">
                  {paragraph}
                </p>
              ))}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
