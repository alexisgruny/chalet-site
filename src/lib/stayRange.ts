/** Plage occupée : `start` = première nuit, `end` = jour de départ (exclusif). Dates YYYY-MM-DD. */
export interface Range {
  start: string;
  end: string;
}

export interface Selection {
  arrival: string | null;
  departure: string | null;
}

/** Durée minimale d'un séjour (cf. conditions de réservation sur /tarifs). */
export const MIN_NIGHTS = 2;

export const EMPTY_SELECTION: Selection = { arrival: null, departure: null };

export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function nightsBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** Une journée est occupée si la nuit qui commence ce jour-là est réservée (start ≤ jour < end). */
export function isBooked(day: string, ranges: Range[]): boolean {
  return ranges.some((range) => range.start <= day && day < range.end);
}

/** Vrai si aucune nuit de [arrival, departure) n'est réservée. */
export function isStayFree(arrival: string, departure: string, ranges: Range[]): boolean {
  return !ranges.some((range) => range.start < departure && arrival < range.end);
}

/** Vrai si un séjour d'au moins MIN_NIGHTS nuits peut commencer ce jour-là. */
export function canArriveOn(day: string, ranges: Range[]): boolean {
  return isStayFree(day, addDays(day, MIN_NIGHTS), ranges);
}

/** Vrai si `day` peut servir de départ pour une arrivée déjà choisie. */
export function isValidDeparture(arrival: string | null, day: string, ranges: Range[]): boolean {
  return (
    arrival !== null && nightsBetween(arrival, day) >= MIN_NIGHTS && isStayFree(arrival, day, ranges)
  );
}

/**
 * Applique un clic sur `day` : complète le séjour si c'est un départ valide,
 * sinon recommence avec `day` comme arrivée (ou efface si aucun séjour ne peut y commencer).
 */
export function nextSelection(current: Selection, day: string, ranges: Range[]): Selection {
  const { arrival, departure } = current;
  if (!departure && isValidDeparture(arrival, day, ranges)) return { arrival, departure: day };
  return canArriveOn(day, ranges) ? { arrival: day, departure: null } : EMPTY_SELECTION;
}

/** Premier jour, à partir de `from`, où un séjour de MIN_NIGHTS nuits est possible. */
export function firstAvailableArrival(from: string, ranges: Range[], maxDays = 366): string | null {
  const horizon = addDays(from, maxDays);
  let day = from;
  while (day < horizon) {
    const blocking = ranges.find((range) => range.start < addDays(day, MIN_NIGHTS) && day < range.end);
    if (!blocking) return day;
    // Saute directement après la réservation qui bloque.
    day = blocking.end > day ? blocking.end : addDays(day, 1);
  }
  return null;
}
