/** Tarifs du chalet, modifiables depuis l'admin. Montants en euros. */

/** Plage de dates d'une saison : nuits du `start` inclus au `end` exclu (YYYY-MM-DD). */
export interface DateRange {
  start: string;
  end: string;
}

export interface Season {
  label: string;
  period: string;
  /** Dates précises de la saison, pour le calcul du prix en ligne (vide = saison par défaut). */
  dates?: DateRange[];
  week: number;
  weekend: number;
  extraNight: number;
  highlight: boolean;
}

export interface Pricing {
  seasons: Season[];
  cleaningFee: number;
  /** Acompte demandé à la réservation en ligne, en % du séjour (ménage compris). */
  depositPercent?: number;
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
  depositPercent: 30,
  supplements: [
    "Taxe de séjour en sus (par personne et par nuit)",
    "Borne de recharge électrique : 25 € le week-end, 45 € la semaine",
  ],
};

const euro = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** 1280 → « 1 280 € » */
export function formatEuro(amount: number): string {
  return `${euro.format(amount)} €`;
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
    const dates = parseDates(s.dates);
    if (typeof dates === "string") return { error: `Saison ${n} : ${dates}` };
    cleanSeasons.push({
      label: (s.label as string).trim(),
      period: ((s.period as string) ?? "").trim(),
      week: Math.round(s.week as number),
      weekend: Math.round(s.weekend as number),
      extraNight: Math.round(s.extraNight as number),
      highlight: s.highlight === true,
      dates,
    });
  }

  if (!isAmount(cleaningFee)) return { error: "Le forfait ménage est invalide." };
  const deposit = (input as Record<string, unknown>).depositPercent ?? DEFAULT_PRICING.depositPercent;
  if (typeof deposit !== "number" || !Number.isInteger(deposit) || deposit < 0 || deposit > 100) {
    return { error: "L'acompte doit être un pourcentage entier entre 0 et 100." };
  }
  if (!Array.isArray(supplements) || supplements.length > 10 || !supplements.every((item) => isText(item, false))) {
    return { error: "Les suppléments sont invalides (10 lignes maximum, 120 caractères par ligne)." };
  }

  return {
    pricing: {
      seasons: cleanSeasons,
      cleaningFee: Math.round(cleaningFee),
      depositPercent: deposit,
      supplements: (supplements as string[]).map((item) => item.trim()).filter(Boolean),
    },
  };
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

function isDay(value: unknown): value is string {
  return typeof value === "string" && ISO_DAY.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

/** Valide les plages de dates d'une saison. Renvoie un message d'erreur ou les plages triées. */
function parseDates(input: unknown): DateRange[] | string {
  if (input === undefined || input === null) return [];
  if (!Array.isArray(input) || input.length > 30) return "dates invalides (30 plages maximum).";
  const ranges: DateRange[] = [];
  for (const range of input) {
    const { start, end } = (range ?? {}) as Record<string, unknown>;
    if (!isDay(start) || !isDay(end)) return "chaque plage doit avoir une date de début et de fin.";
    if (end <= start) return `la plage du ${start} doit finir après son début.`;
    ranges.push({ start, end });
  }
  return ranges.sort((a, b) => a.start.localeCompare(b.start));
}

// ── Calcul du prix d'un séjour ─────────────────────────────────────────────

export interface StayQuote {
  nights: number;
  /** Nuits par saison (ordre des saisons). */
  bySeason: { label: string; nights: number }[];
  accommodation: number;
  cleaningFee: number;
  total: number;
  depositPercent: number;
  deposit: number;
}

function addDay(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

/** Saison d'une nuit : la première dont une plage contient la date, sinon la première saison (par défaut). */
export function seasonIndexFor(day: string, seasons: Season[]): number {
  const index = seasons.findIndex((season) => season.dates?.some((range) => range.start <= day && day < range.end));
  return index === -1 ? 0 : index;
}

/** Prix d'un séjour de `nights` nuits entièrement dans une saison (semaines + nuits supplémentaires, ou week-end). */
export function seasonPrice(season: Season, nights: number): number {
  if (nights >= 7) return Math.floor(nights / 7) * season.week + (nights % 7) * season.extraNight;
  return season.weekend + Math.max(0, nights - 2) * season.extraNight;
}

/**
 * Prix d'un séjour [arrival, departure). Si le séjour couvre plusieurs saisons, le prix est
 * réparti au prorata des nuits passées dans chacune. Ménage inclus ; taxe de séjour en sus.
 */
export function quoteStay(pricing: Pricing, arrival: string, departure: string): StayQuote {
  const counts = pricing.seasons.map(() => 0);
  let nights = 0;
  for (let day = arrival; day < departure; day = addDay(day)) {
    counts[seasonIndexFor(day, pricing.seasons)]++;
    nights++;
    if (nights > 366) throw new Error("Séjour trop long.");
  }
  if (nights === 0) throw new Error("Séjour vide.");

  const accommodation = Math.round(
    pricing.seasons.reduce((sum, season, i) => sum + (seasonPrice(season, nights) * counts[i]) / nights, 0),
  );
  const total = accommodation + pricing.cleaningFee;
  const depositPercent = pricing.depositPercent ?? DEFAULT_PRICING.depositPercent ?? 30;
  return {
    nights,
    bySeason: pricing.seasons.map((season, i) => ({ label: season.label, nights: counts[i] })).filter((s) => s.nights > 0),
    accommodation,
    cleaningFee: pricing.cleaningFee,
    total,
    depositPercent,
    deposit: Math.round((total * depositPercent) / 100),
  };
}
