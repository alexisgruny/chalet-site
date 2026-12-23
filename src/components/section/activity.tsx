import type { Lang, Translations } from "@/lib/i18n";
import { toneClasses, type Tone } from "@/lib/tone";

const TEXTS: Translations<{
  title: string;
  winter: string;
  winterItems: string[];
  summer: string;
  summerItems: string[];
  outdoor: string;
  outdoorBody: string;
}> = {
  fr: {
    title: "Activités autour du chalet",
    winter: "Hiver",
    winterItems: ["Ski à Gérardmer + sentiers raquettes", "Ski nordique", "Station de ski "],
    summer: "Été",
    summerItems: [
      "Lac de Gérardmer : baignade, pédalo, voile, canoë",
      "Randonnées et VTT dans les Vosges",
      "Lac de Longemer (Xonrupt)",
      "Parapente, Bol d'Air (La Bresse)",
    ],
    outdoor: "Espace extérieur",
    outdoorBody:
      "Profitez d'un espace dédié aux loisirs, avec zone en gravillons parfaite pour une partie de boules, des jeux en famille. Les boules et jeux de quilles sont mis à votre disposition sur place afin de partager un bon moment en plein air.",
  },
  en: {
    title: "Things to do around the chalet",
    winter: "Winter",
    winterItems: ["Skiing in Gérardmer + snowshoe trails", "Cross-country skiing", "Ski resort"],
    summer: "Summer",
    summerItems: [
      "Lake Gérardmer: swimming, pedal boats, sailing, canoeing",
      "Hiking and mountain biking in the Vosges",
      "Lake Longemer (Xonrupt)",
      "Paragliding, Bol d'Air adventure park (La Bresse)",
    ],
    outdoor: "Outdoor area",
    outdoorBody:
      "Enjoy an outdoor area made for fun, with a gravel pitch that is perfect for a game of boules or family games. Boules and skittles are provided on site so you can have a good time together in the fresh air.",
  },
};

/** `tone` : couleur de fond selon la position dans la page (alternance beige / vert). */
export default function Activity({ tone = "green", lang }: { tone?: Tone; lang: Lang }) {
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
      <h3 className="card-title">{texts.winter}</h3>
      <ul className="card-list">
        {texts.winterItems.map((item) => (
          <li key={item}>• {item}</li>
        ))}
      </ul>
    </div>

    <div className="card">
      <h3 className="card-title">{texts.summer}</h3>
      <ul className="card-list">
        {texts.summerItems.map((item) => (
          <li key={item}>• {item}</li>
        ))}
      </ul>
    </div>
  </div>

  <div className="mt-4 card">
    <h3 className="card-title">{texts.outdoor}</h3>
    <p className="text-muted text-sm leading-relaxed">
      {texts.outdoorBody}
    </p>
  </div>

  </div>
</section>
);
}
