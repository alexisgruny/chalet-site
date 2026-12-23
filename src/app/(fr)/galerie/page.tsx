import GalleryPage from "@/components/page/galleryPage";
import { createPageMetadata } from "@/lib/seo";

// Régénérée au plus toutes les heures, et immédiatement après une modification dans l'admin.
export const revalidate = 3600;

export const metadata = createPageMetadata({
  title: "Photos du chalet à Gérardmer",
  description:
    "Découvrez en photos le Chalet Jaïa à Gérardmer : séjour, cuisine, chambres, coin montagne, salle de bain et extérieur.",
  route: "gallery",
  lang: "fr",
});

export default function Page() {
  return <GalleryPage lang="fr" />;
}
