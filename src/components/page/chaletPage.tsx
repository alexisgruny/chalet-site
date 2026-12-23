import HeroChalet from "@/components/section/heroChalet";
import FeaturesBar from "@/components/section/featuresBar";
import Localisation from "@/components/section/localisation";
import Activity from "@/components/section/activity";
import Equipements from "@/components/section/equipements";
import FAQ from "@/components/section/faq";
import CallToAction from "@/components/section/callToAction";
import Description from "@/components/section/description";
import Sleeping from "@/components/section/sleeping";
import Services from "@/components/section/services";
import type { Lang } from "@/lib/i18n";

export default function ChaletPage({ lang }: { lang: Lang }) {
  return (
    <>
      {/* HERO */}
      <HeroChalet lang={lang} />

      {/* Presentation du chalet */}
      <Description tone="beige" lang={lang} />

      {/* Infos essentielles */}
      <FeaturesBar tone="green" lang={lang} />

      {/* Couchages */}
      <Sleeping tone="beige" lang={lang} />

      {/* Équipements */}
      <Equipements tone="green" lang={lang} />

      {/* Services */}  
      <Services tone="beige" lang={lang} />

      {/* Localisation */}
      <Localisation tone="green" lang={lang} />

      {/* Activités */}
      <Activity tone="beige" lang={lang} />

      {/* faq */}
      <FAQ tone="green" lang={lang} />

      {/* CTA */}
      <CallToAction tone="beige" lang={lang} />
    </>
  );
}