import Link from "next/link";
import Image from "next/image";
import type { Lang, Translations } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";

const TEXTS: Translations<{
  imageAlt: string;
  title: string;
  subtitle: string;
  registration: string;
  owner: string;
  tags: string[];
  discover: string;
}> = {
  fr: {
    imageAlt: "Chalet à la montagne",
    title: "Chalet Jaïa, chalet cosy à Gérardmer",
    subtitle: "6 personnes • vue panoramique sur les Vosges",
    registration: "Numéro d’enregistrement meublé de tourisme : N° 88196 26 0134 G8",
    owner: "Annonce d’un particulier",
    tags: ["Poêle à pellets", "Climatisation", "Parking", "Wifi"],
    discover: "Découvrir le chalet",
  },
  en: {
    imageAlt: "Chalet in the mountains",
    title: "Chalet Jaïa, a cosy chalet in Gérardmer",
    subtitle: "6 guests • panoramic views of the Vosges mountains",
    registration: "Holiday rental registration number: 88196 26 0134 G8",
    owner: "Listed by a private owner",
    tags: ["Pellet stove", "Air conditioning", "Parking", "Wi-Fi"],
    discover: "Discover the chalet",
  },
};

export default function Hero({ lang }: { lang: Lang }) {
  const texts = TEXTS[lang];
  return (
    <section className="relative h-[100svh] min-h-[32rem] w-full -mt-16 overflow-hidden">
      {/* Image */}
      <Image
        src="/images/chalet/exterieur/exterieur30.jpg"
        alt={texts.imageAlt}
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/25" />

      {/* Gradient mobile (bas → haut) */}
      <div className="md:hidden absolute inset-0 bg-gradient-to-t from-[#3a4b3c]/90 via-[#3a4b3c]/30 to-transparent" />

      {/* Content */}
      <div className="absolute inset-0 flex items-end md:items-stretch">

        {/* Desktop : panneau latéral */}
        <div className="hidden md:flex bg-[#3a4b3c]/80 backdrop-blur-sm w-1/3 h-full items-center justify-center p-12">
          <div className="space-y-4 max-w-md">
            <h1 className="text-5xl font-bold text-white leading-tight">
              {texts.title}
            </h1>
            <p className="text-white/90 text-lg">
              {texts.subtitle}
            </p>
            <div className="space-y-1 text-sm text-white/85">
              <p>{texts.registration}</p>
              <p>{texts.owner}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {texts.tags.map((t) => (
                <span key={t} className="bg-white/15 text-white px-3 py-1 rounded-full text-sm backdrop-blur">
                  {t}
                </span>
              ))}
            </div>
            <div className="pt-2">
              <Link href={ROUTES.chalet[lang]} className="btn-secondary">
                {texts.discover}
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile : contenu en bas */}
        <div className="md:hidden w-full p-6 pb-12 space-y-3">
          <h1 className="text-3xl font-bold text-white leading-tight">
            {texts.title}
          </h1>
          <p className="text-white/85 text-base">
            {texts.subtitle}
          </p>
          <div className="space-y-1 text-sm text-white/85">
            <p>{texts.registration}</p>
            <p>{texts.owner}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {texts.tags.map((t) => (
              <span key={t} className="bg-white/15 text-white px-3 py-1 rounded-full text-sm backdrop-blur">
                {t}
              </span>
            ))}
          </div>
          <div className="pt-1">
            <Link href={ROUTES.chalet[lang]} className="btn-secondary text-sm">
              {texts.discover}
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}