import type { Lang, Translations } from "@/lib/i18n";
import { toneClasses, type Tone } from "@/lib/tone";

const TEXTS: Translations<{
  title: string;
  intro: string;
  rooms: { name: string; items: string[] }[];
}> = {
  fr: {
    title: "Couchages",
    intro:
      "Le chalet accueille jusqu'à 6 personnes réparties sur 3 espaces nuit distincts. Lits faits et linge fourni à l'arrivée.",
    rooms: [
      {
        name: "Chambre rez-de-chaussée",
        items: [
          "Lit double 160×200",
          "Placard avec penderie et étagères",
          "Table de chevet",
          "Télévision",
        ],
      },
      {
        name: "Chambre étage",
        items: [
          "Lit double 160×200",
          "Table de chevet",
          "Dressing partagé avec le coin montagne",
        ],
      },
      {
        name: "Coin montagne",
        items: [
          "2 lits 80×190",
          "Coin détente et jeux",
          "Petit bureau",
          "Télévision",
        ],
      },
    ],
  },
  en: {
    title: "Sleeping arrangements",
    intro:
      "The chalet sleeps up to 6 guests across 3 separate sleeping areas. Beds are made up and linen is provided on arrival.",
    rooms: [
      {
        name: "Ground-floor bedroom",
        items: [
          "Double bed, 160 × 200 cm",
          "Wardrobe with hanging space and shelves",
          "Bedside table",
          "Television",
        ],
      },
      {
        name: "Upstairs bedroom",
        items: [
          "Double bed, 160 × 200 cm",
          "Bedside table",
          "Walk-in wardrobe shared with the mountain nook",
        ],
      },
      {
        name: "Mountain nook",
        items: [
          "2 single beds, 80 × 190 cm",
          "Relaxation and games area",
          "Small desk",
          "Television",
        ],
      },
    ],
  },
};

/** `tone` : couleur de fond selon la position dans la page (alternance beige / vert). */
export default function Sleeping({ tone = "green", lang }: { tone?: Tone; lang: Lang }) {
  const t = toneClasses(tone);
  const texts = TEXTS[lang];
  return (
    <section className={t.section}>
      <div className="container-section">
        <h2 className={t.title}>{texts.title}</h2>
        <p className={`${t.muted} mb-8 max-w-2xl`}>
          {texts.intro}
        </p>

        <div className="grid gap-4 md:grid-cols-3">
          {texts.rooms.map(({ name, items }) => (
            <div key={name} className={`${t.panel} space-y-3`}>
              <h3 className={`font-bold ${t.panelTitle}`}>{name}</h3>
              <ul className="space-y-1">
                {items.map((item) => (
                  <li key={item} className={`flex gap-2 text-sm ${t.panelText}`}>
                    <span className={`mt-1.5 h-1.5 w-1.5 rounded-full flex-shrink-0 ${t.dot}`} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
