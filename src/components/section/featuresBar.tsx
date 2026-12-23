import {
  Users,
  Bed,
  Ruler,
  KeyRound,
  BatteryCharging,
  Flame,
} from "lucide-react";
import type { Lang, Translations } from "@/lib/i18n";

type Feature = {
  label: Translations<string>;
  icon: React.ComponentType<{ className?: string }>;
};

const features: Feature[] = [
  { label: { fr: "6 personnes", en: "6 guests" }, icon: Users },
  { label: { fr: "83 m²", en: "83 m²" }, icon: Ruler },
  { label: { fr: "2 ch + coin montagne", en: "2 bedrooms + mountain nook" }, icon: Bed },
  { label: { fr: "Boite à clef", en: "Key box" }, icon: KeyRound },
  { label: { fr: "Borne électrique", en: "EV charging point" }, icon: BatteryCharging },
  { label: { fr: "Poêle à pellets", en: "Pellet stove" }, icon: Flame },
];

/** `tone` : couleur de fond, pour garder l'alternance vert / beige selon la page. */
export default function FeaturesBar({ tone = "beige", lang }: { tone?: "beige" | "green"; lang: Lang }) {
  const green = tone === "green";
  return (
    <section className={`${green ? "bg-[#3a4b3c]" : "bg-[#EBE2D6]"} py-8`}>
      <div className="container-section">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 place-items-center">
            {features.map(({ label, icon: Icon }) => (
              <div
                key={label.fr}
                className={`w-full max-w-xs backdrop-blur rounded-xl flex items-center gap-3 p-4 shadow-md ${
                  green ? "bg-white/10 text-white" : "bg-white/45 text-[#3a4b3c]"
                }`}
              >
                <div className="h-12 w-12 flex items-center justify-center">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-semibold leading-tight">{label[lang]}</span>
              </div>
            ))}
        </div>
        </div>
    </section>
  );
}