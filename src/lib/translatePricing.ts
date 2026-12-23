import type { Pricing } from "@/lib/pricing";

/**
 * Traduction anglaise des textes de tarifs saisis en français dans l'admin.
 * Les nombres sont remplacés par « # » : changer un prix dans l'admin ne casse donc pas la traduction.
 * Un texte absent de cette liste s'affiche en français sur la version anglaise : l'ajouter ici.
 */
const PHRASES: Record<string, string> = {
  "Basse saison": "Low season",
  "Moyenne saison": "Mid season",
  "Haute saison": "High season",
  "Très haute saison": "Peak season",
  "Vacances scolaires": "French school holidays",
  "Hors vacances scolaires": "Outside French school holidays",
  "Noël, Nouvel an, festivités": "Christmas, New Year, festive periods",
  "Taxe de séjour en sus (par personne et par nuit)": "Tourist tax not included (per person, per night)",
  "Borne de recharge électrique : # € le week-end, # € la semaine":
    "Electric vehicle charging point: €# per weekend, €# per week",
};

/** 25 · 1 200 · 12,50 */
const NUMBER = /\d{1,3}(?:\s\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g;

/** Ignore la casse, les espaces multiples ou insécables et le type d'apostrophe. */
function normalize(text: string): string {
  return text.trim().replace(/\s+/g, " ").replace(/’/g, "'").toLowerCase();
}

const BY_KEY = new Map(Object.entries(PHRASES).map(([french, english]) => [normalize(french), english]));

/** « 1 200 » → « 1,200 », « 12,50 » → « 12.50 » */
function toEnglishNumber(value: string): string {
  return value.replace(",", ".").replace(/\s/g, ",");
}

export function translatePhrase(french: string): string {
  const numbers = french.match(NUMBER) ?? [];
  const english = BY_KEY.get(normalize(french.replace(NUMBER, "#")));
  if (!english) return french;
  let index = 0;
  return english.replace(/#/g, () => toEnglishNumber(numbers[index++]));
}

export function translatePricing(pricing: Pricing): Pricing {
  return {
    ...pricing,
    seasons: pricing.seasons.map((season) => ({
      ...season,
      label: translatePhrase(season.label),
      period: translatePhrase(season.period),
    })),
    supplements: pricing.supplements.map(translatePhrase),
  };
}
