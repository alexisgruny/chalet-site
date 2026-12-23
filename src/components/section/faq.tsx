"use client";

import type { Lang, Translations } from "@/lib/i18n";
import { toneClasses, type Tone } from "@/lib/tone";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

const TEXTS: Translations<{ title: string; faqs: { q: string; a: string }[] }> = {
  fr: {
    title: "Questions fréquentes",
    faqs: [
      {
        q: "Combien de temps faut-il pour rejoindre le lac de Gérardmer\u00a0?",
        a: "Le lac de Gérardmer se trouve à environ 8 minutes en voiture du chalet.",
      },
      {
        q: "Le linge est-il fourni\u00a0?",
        a: "Oui : les lits sont faits à votre arrivée et les serviettes sont fournies.",
      },
      {
        q: "L'arrivée est-elle autonome\u00a0?",
        a: "Oui, grâce à une boîte à clés sécurisée dont le code vous sera transmis avant votre arrivée. Un accueil personnalisé par notre service de conciergerie est également possible sur rendez-vous.",
      },
      {
        q: "Peut-on recharger une voiture électrique\u00a0?",
        a: "Oui, le chalet dispose d'une borne de recharge : 25 € le week-end ou 45 € la semaine.",
      },
    ],
  },
  en: {
    title: "Frequently asked questions",
    faqs: [
      {
        q: "How long does it take to get to Lake Gérardmer?",
        a: "Lake Gérardmer is about 8 minutes by car from the chalet.",
      },
      {
        q: "Is linen provided?",
        a: "Yes: beds are made up before you arrive and towels are provided.",
      },
      {
        q: "Is self check-in available?",
        a: "Yes, thanks to a secure key box. We will send you the code before you arrive. Our concierge service can also welcome you in person, by appointment.",
      },
      {
        q: "Can I charge an electric car?",
        a: "Yes, the chalet has a charging point: €25 per weekend or €45 per week.",
      },
    ],
  },
};

/** `tone` : couleur de fond selon la position dans la page (alternance beige / vert). */
export default function FAQ({ tone = "beige", lang }: { tone?: Tone; lang: Lang }) {
  const t = toneClasses(tone);
  const texts = TEXTS[lang];
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className={t.section}>
      <div className="container-section">
        <h2 className={t.title}>{texts.title}</h2>

        <div className="grid gap-3 md:grid-cols-2">
          {texts.faqs.map(({ q, a }, i) => (
            <div key={i} className="card p-0 overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 px-4 py-3 text-left"
                aria-expanded={open === i}
                aria-controls={`faq-answer-${i}`}
              >
                <span
                  className="font-semibold text-[#3a4b3c] text-sm sm:text-base"
                >
                  {q}
                </span>
                <ChevronDown
                  className={`h-5 w-5 text-[#3a4b3c]/50 flex-shrink-0 transition-transform duration-200 ${
                    open === i ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                id={`faq-answer-${i}`}
                className={`px-4 pb-3 text-muted text-sm leading-relaxed border-t border-gray-100 pt-2${open === i ? "" : " hidden"}`}
              >
                {a}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
