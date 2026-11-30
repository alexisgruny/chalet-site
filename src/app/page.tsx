import Hero from "@/components/section/hero";
import FeaturesBar from "@/components/section/featuresBar";
import GalleryPreview from "@/components/section/galleryPreview";
import Description from "@/components/section/description";
import EcoCommitment from "@/components/section/ecoCommitment";
import CallToAction from "@/components/section/callToAction";

// L'aperçu de la galerie suit les photos choisies dans l'admin.
export const revalidate = 3600;

export default function Home() {
  return (
    <>
      {/* HERO */}
        <Hero />
      {/* BANDEAU INFO*/}
        <FeaturesBar />
      {/* DESCRIPTION */}
        <Description />
      {/* DÉMARCHE ÉCORESPONSABLE */}
        <EcoCommitment />
      {/* GALERIE */}
       <GalleryPreview tone="green" />
      {/* CALL TO ACTION */}
        <CallToAction tone="beige" />
      </>
  );
}