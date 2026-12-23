import PricingPage from "@/components/page/pricingPage";
import { createPageMetadata } from "@/lib/seo";

// Régénérée au plus toutes les 15 min, et immédiatement après une modification dans l'admin.
export const revalidate = 900;

export const metadata = createPageMetadata({
  title: "Tarifs de location du chalet à Gérardmer",
  description:
    "Consultez les tarifs de location du Chalet Jaïa à Gérardmer : prix à la semaine et au week-end, équipements inclus et conditions de réservation.",
  route: "pricing",
  lang: "fr",
});

export default function Page() {
  return <PricingPage lang="fr" />;
}
