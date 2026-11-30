import GalleryClient from "@/components/section/galleryClient";
import CallToAction from "@/components/section/callToAction";
import { getGallery } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";

// Régénérée au plus toutes les heures, et immédiatement après une modification dans l'admin.
export const revalidate = 3600;

export const metadata = createPageMetadata({
  title: "Photos du chalet à Gérardmer",
  description:
    "Découvrez en photos le Chalet Jaïa à Gérardmer : séjour, cuisine, chambres, coin montagne, salle de bain et extérieur.",
  path: "/galerie",
});

export default async function GaleriePage() {
  const photos = await getGallery();

  return (
    <>
      <GalleryClient photos={photos} />
      <CallToAction />
    </>
  );
}