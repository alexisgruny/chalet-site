import Link from "next/link";
import Image from "next/image";
import type { Lang, Translations } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";

const TEXTS: Translations<{
  imageAlt: string;
  title: string;
  subtitle: string;
  intro: string;
  tags: string[];
  book: string;
  photos: string;
}> = {
  fr: {
    imageAlt: "Chalet Jaïa à Gérardmer",
    title: "Location chalet à Gérardmer – Chalet Jaïa",
    subtitle: "Gérardmer • 6 personnes • 83 m² • 2 chambres + coin montagne",
    intro:
      "Chalet tout confort dans les Vosges, à 8 minutes en voiture du lac de Gérardmer : poêle à pellets, climatisation, wifi, arrivée autonome et linge inclus.",
    tags: ["Poêle à pellets", "Climatisation", "Arrivée autonome", "Lits faits + serviettes"],
    book: "Demander une réservation",
    photos: "Voir les photos",
  },
  en: {
    imageAlt: "Chalet Jaïa in Gérardmer",
    title: "Chalet to rent in Gérardmer – Chalet Jaïa",
    subtitle: "Gérardmer • 6 guests • 83 m² • 2 bedrooms + mountain nook",
    intro:
      "A chalet with every comfort in the Vosges mountains, 8 minutes by car from Lake Gérardmer: pellet stove, air conditioning, Wi-Fi, self check-in and linen included.",
    tags: ["Pellet stove", "Air conditioning", "Self check-in", "Beds made up + towels"],
    book: "Request a booking",
    photos: "See the photos",
  },
};

export default function HeroChalet({ lang }: { lang: Lang }) {
const texts = TEXTS[lang];
return (

<section className="w-full relative">
        <div className="relative h-[70vh] min-h-[520px] md:h-[40vh] md:min-h-[320px] w-full">

          {/* Image */}
          <Image
            src="/images/chalet/salon/salon1.jpeg"
            alt={texts.imageAlt}
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />

          {/* Overlay */}
          <div className="absolute inset-0 bg-black/45" />

          {/* Content */}
        <div className="absolute inset-0 flex items-end">
          <div className="w-full">
            <div className="container-section pb-10">
              <h1 className="text-3xl md:text-5xl font-bold text-white">
                {texts.title}
              </h1>
              <p className="text-white/90 mt-2">
                {texts.subtitle}
              </p>

              <p className="text-white/85 mt-3 max-w-2xl">
                {texts.intro}
              </p>

              <div className="flex flex-wrap gap-2 mt-4">
                {texts.tags.map((t) => (
                  <span
                    key={t}
                    className="bg-white/15 text-white px-3 py-1 rounded-full text-sm backdrop-blur"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mt-6">
                <Link href={ROUTES.contact[lang]} className="btn-primary text-sm text-center">
                  {texts.book}
                </Link>
                <Link href={ROUTES.gallery[lang]} className="btn-secondary text-sm text-center">
                  {texts.photos}
                </Link>
              </div>
            </div>
          </div>
        </div>
        </div>
      </section>
);
}
