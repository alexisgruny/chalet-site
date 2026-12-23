import Hero from "@/components/section/hero";
import FeaturesBar from "@/components/section/featuresBar";
import GalleryPreview from "@/components/section/galleryPreview";
import Description from "@/components/section/description";
import EcoCommitment from "@/components/section/ecoCommitment";
import CallToAction from "@/components/section/callToAction";
import type { Lang } from "@/lib/i18n";

export default function HomePage({ lang }: { lang: Lang }) {
  return (
    <>
      {/* HERO */}
        <Hero lang={lang} />
      {/* BANDEAU INFO*/}
        <FeaturesBar lang={lang} />
      {/* DESCRIPTION */}
        <Description lang={lang} />
      {/* DÉMARCHE ÉCORESPONSABLE */}
        <EcoCommitment lang={lang} />
      {/* GALERIE */}
       <GalleryPreview tone="green" lang={lang} />
      {/* CALL TO ACTION */}
        <CallToAction tone="beige" lang={lang} />
      </>
  );
}