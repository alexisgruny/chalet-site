import type { Lang, Translations } from "@/lib/i18n";

const TEXTS: Translations<{
  title: string;
  intro: string;
  lead: string;
  commitments: string[];
  outro: string;
}> = {
  fr: {
    title: "Notre démarche écoresponsable",
    intro:
      "Au Chalet Jaïa, nous avons à cœur de réduire notre impact environnemental tout en vous offrant un séjour confortable.",
    lead: "Pour cela, nous privilégions :",
    commitments: [
      "Le tri sélectif des déchets et le compostage.",
      "Des produits d'entretien naturels (vinaigre blanc, savon noir...).",
      "Des éponges, chiffons et brosses réutilisables.",
      "Un éclairage LED basse consommation.",
      "Un électroménager choisi, dans la mesure du possible, pour sa faible consommation d'énergie.",
      "Un poêle à granulés, un ballon thermodynamique et une climatisation réversible performante.",
      "Un local vélo pour encourager les mobilités douces.",
      "Une borne de recharge pour véhicules électriques.",
    ],
    outro:
      "Chaque geste compte. Nous remercions nos voyageurs de participer à cette démarche afin de préserver ensemble la beauté de notre environnement naturel.",
  },
  en: {
    title: "Our eco-friendly approach",
    intro:
      "At Chalet Jaïa, we care about reducing our environmental impact while offering you a comfortable stay.",
    lead: "That is why we favour:",
    commitments: [
      "Waste sorting and composting.",
      "Natural cleaning products (white vinegar, black soap...).",
      "Reusable sponges, cloths and brushes.",
      "Low-energy LED lighting.",
      "Household appliances chosen, wherever possible, for their low energy consumption.",
      "A pellet stove, a heat pump water heater and efficient reversible air conditioning.",
      "A bike storage room to encourage greener ways of getting around.",
      "A charging point for electric vehicles.",
    ],
    outro:
      "Every little helps. We thank our guests for joining in, so that together we can preserve the beauty of our natural surroundings.",
  },
};

/** `tone` : couleur de fond, pour garder l'alternance vert / beige selon la page. */
export default function EcoCommitment({ tone = "beige", lang }: { tone?: "beige" | "green"; lang: Lang }) {
  const green = tone === "green";
  const texts = TEXTS[lang];
  const muted = green ? "text-white/70" : "text-muted";
  return (
    <section className={green ? "section-green" : "section-beige"}>
      <div className="container-section">
        <h2 className={green ? "title-section-green" : "title-section-beige"}>🌿 {texts.title}</h2>
        <p className={`${muted} max-w-3xl`}>
          {texts.intro}
        </p>

        <p className={`font-semibold mt-6 mb-3 ${green ? "text-white" : "text-[#3a4b3c]"}`}>
          {texts.lead}
        </p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {texts.commitments.map((commitment) => (
            <li key={commitment} className={`flex items-start gap-3 ${green ? "card-dark" : "card"}`}>
              <span
                aria-hidden="true"
                className={`mt-1 h-2 w-2 flex-shrink-0 rounded-full ${green ? "bg-[#EBE2D6]" : "bg-[#3a4b3c]"}`}
              />
              <span className={green ? "text-sm leading-relaxed text-white/85" : "text-body-sm"}>{commitment}</span>
            </li>
          ))}
        </ul>

        <p className={`${muted} mt-6 max-w-3xl`}>
          {texts.outro}
        </p>
      </div>
    </section>
  );
}
