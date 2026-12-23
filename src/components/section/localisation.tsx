import type { Lang, Translations } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";
import { toneClasses, type Tone } from "@/lib/tone";
import Link from "next/link";

const TEXTS: Translations<{
  title: string;
  distances: string;
  distanceItems: string[];
  accessLink: string;
  setting: string;
  settingParagraphs: string[];
}> = {
  fr: {
    title: "Localisation et accès",
    distances: "Distances",
    distanceItems: [
      "Lac de Gérardmer : 8 min en voiture",
      "Centre-ville : 7,8 km",
      "Station de ski Gérardmer : 9,8 km",
      "Station de ski La Bresse : 22 km",
      "Gare de Remiremont : 20 km",
    ],
    accessLink: "Voir les informations d’accès",
    setting: "Un cadre paisible",
    settingParagraphs: [
      "Le Chalet Jaïa se situe dans un environnement calme, idéal pour se reposer, tout en restant proche des lacs, des randonnées et des stations de ski.",
      "Parfait pour un week-end à Gérardmer ou des vacances dans les Vosges, en toute saison.",
    ],
  },
  en: {
    title: "Location and access",
    distances: "Distances",
    distanceItems: [
      "Lake Gérardmer: 8 min by car",
      "Town centre: 7.8 km",
      "Gérardmer ski resort: 9.8 km",
      "La Bresse ski resort: 22 km",
      "Remiremont train station: 20 km",
    ],
    accessLink: "See how to get here",
    setting: "A peaceful setting",
    settingParagraphs: [
      "Chalet Jaïa is set in quiet surroundings, ideal for unwinding, while still being close to the lakes, hiking trails and ski resorts.",
      "Perfect for a weekend in Gérardmer or a holiday in the Vosges, whatever the season.",
    ],
  },
};

/** `tone` : couleur de fond selon la position dans la page (alternance beige / vert). */
export default function Localisation({ tone = "beige", lang }: { tone?: Tone; lang: Lang }) {
  const t = toneClasses(tone);
  const texts = TEXTS[lang];
    return (
        <section className={t.section}>
            <div className="container-section">
                <h2 className={t.title}>
                    {texts.title}
                </h2>

                <div className="grid gap-4 md:grid-cols-2">
                    <div className="card">
                        <h3 className="font-bold text-lg text-[#3a4b3c]">{texts.distances}</h3>
                        <ul className="mt-4 space-y-2 text-[#3a4b3c]/70">
                            {texts.distanceItems.map((item) => (
                                <li key={item}>• {item}</li>
                            ))}
                        </ul>

                        <Link
                            href={ROUTES.location[lang]}
                            className="mt-6 inline-flex font-semibold text-[#3a4b3c] underline underline-offset-4 hover:opacity-80"
                        >
                            {texts.accessLink}
                        </Link>
                    </div>

                    <div className="card">
                        <h3 className="font-bold text-lg text-[#3a4b3c]">{texts.setting}</h3>
                        {texts.settingParagraphs.map((paragraph) => (
                            <p key={paragraph} className="text-[#3a4b3c]/70 mt-3 leading-relaxed">
                                {paragraph}
                            </p>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}