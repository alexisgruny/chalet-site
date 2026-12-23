import ChaletPage from "@/components/page/chaletPage";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Le chalet : 83 m² pour 6 personnes à Gérardmer",
  description:
    "Visitez le Chalet Jaïa à Gérardmer : 83 m², 6 couchages, chambres, coin montagne, équipements et services pour votre séjour dans les Vosges.",
  route: "chalet",
  lang: "fr",
});

export default function Page() {
  return <ChaletPage lang="fr" />;
}
