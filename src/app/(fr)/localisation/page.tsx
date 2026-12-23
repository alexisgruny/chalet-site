import LocationPage from "@/components/page/locationPage";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Accès et localisation à Gérardmer, Vosges",
  description:
    "Préparez votre arrivée au Chalet Jaïa à Gérardmer : itinéraires, distances depuis le lac, les pistes et les gares, et informations de stationnement.",
  route: "location",
  lang: "fr",
});

export default function Page() {
  return <LocationPage lang="fr" />;
}
