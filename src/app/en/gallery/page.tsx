import GalleryPage from "@/components/page/galleryPage";
import { createPageMetadata } from "@/lib/seo";

// Régénérée au plus toutes les heures, et immédiatement après une modification dans l'admin.
export const revalidate = 3600;

export const metadata = createPageMetadata({
  title: "Photos of the chalet in Gérardmer",
  description:
    "See Chalet Jaïa in Gérardmer in pictures: living room, kitchen, bedrooms, mountain nook, bathroom and outdoor areas.",
  route: "gallery",
  lang: "en",
});

export default function Page() {
  return <GalleryPage lang="en" />;
}
