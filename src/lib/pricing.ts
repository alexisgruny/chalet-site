import type { Lang } from "@/lib/i18n";

/** Tarifs du chalet, modifiables depuis l'admin. Montants en euros. */

export interface Season {
  label: string;
  period: string;
  week: number;
  weekend: number;
  extraNight: number;
  highlight: boolean;
}

export interface Pricing {
  seasons: Season[];
  cleaningFee: number;
  /** Suppléments affichés sous « Tout est inclus » (hors forfait ménage, ajouté automatiquement). */
  supplements: string[];
}

export const DEFAULT_PRICING: Pricing = {
  seasons: [
    { label: "Basse saison", period: "Hors vacances scolaires", week: 1280, weekend: 450, extraNight: 183, highlight: false },
    { label: "Moyenne saison", period: "Vacances scolaires", week: 1480, weekend: 496, extraNight: 211, highlight: true },
    { label: "Haute saison", period: "Noël, Nouvel an, festivités", week: 1780, weekend: 592, extraNight: 254, highlight: false },
  ],
  cleaningFee: 120,
  supplements: [
    "Taxe de séjour en sus (par personne et par nuit)",
    "Borne de recharge électrique : 25 € le week-end, 45 € la semaine",
  ],
};

const euro = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const euroEn = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });

/** 1280 → « 1 280 € » en français, « €1,280 » en anglais. */
export function formatEuro(amount: number, lang: Lang = "fr"): string {
  return lang === "en" ? `€${euroEn.format(amount)}` : `${euro.format(amount)} €`;
}

const MAX_AMOUNT = 100_000;
const MAX_TEXT = 120;

function isAmount(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= MAX_AMOUNT;
}

function isText(value: unknown, required = true): value is string {
  return typeof value === "string" && value.length <= MAX_TEXT && (!required || value.trim().length > 0);
}

/** Valide des tarifs reçus de l'admin. Renvoie une erreur lisible, ou les tarifs nettoyés. */
export function parsePricing(input: unknown): { pricing?: Pricing; error?: string } {
  if (!input || typeof input !== "object") return { error: "Données invalides." };
  const { seasons, cleaningFee, supplements } = input as Record<string, unknown>;

  if (!Array.isArray(seasons) || seasons.length < 1 || seasons.length > 6) {
    return { error: "Il faut entre 1 et 6 saisons." };
  }
  const cleanSeasons: Season[] = [];
  for (const [index, season] of seasons.entries()) {
    const s = season as Record<string, unknown>;
    const n = index + 1;
    if (!isText(s.label)) return { error: `Saison ${n} : le nom est obligatoire.` };
    if (!isText(s.period, false)) return { error: `Saison ${n} : la période est trop longue.` };
    for (const key of ["week", "weekend", "extraNight"] as const) {
      if (!isAmount(s[key])) return { error: `Saison ${n} : un prix est invalide.` };
    }
    cleanSeasons.push({
      label: (s.label as string).trim(),
      period: ((s.period as string) ?? "").trim(),
      week: Math.round(s.week as number),
      weekend: Math.round(s.weekend as number),
      extraNight: Math.round(s.extraNight as number),
      highlight: s.highlight === true,
    });
  }

  if (!isAmount(cleaningFee)) return { error: "Le forfait ménage est invalide." };
  if (!Array.isArray(supplements) || supplements.length > 10 || !supplements.every((item) => isText(item, false))) {
    return { error: "Les suppléments sont invalides (10 lignes maximum, 120 caractères par ligne)." };
  }

  return {
    pricing: {
      seasons: cleanSeasons,
      cleaningFee: Math.round(cleaningFee),
      supplements: (supplements as string[]).map((item) => item.trim()).filter(Boolean),
    },
  };
}
