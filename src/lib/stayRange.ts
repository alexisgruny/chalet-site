/** Plage occupée : `start` = première nuit, `end` = jour de départ (exclusif). Dates YYYY-MM-DD. */
export interface Range {
  start: string;
  end: string;
}

export interface Selection {
  arrival: string | null;
  departure: string | null;
}

/** Une journée est occupée si la nuit qui commence ce jour-là est réservée (start ≤ jour < end). */
export function isBooked(day: string, ranges: Range[]): boolean {
  return ranges.some((range) => range.start <= day && day < range.end);
}

/** Vrai si aucune nuit de [arrival, departure) n'est réservée. */
export function isStayFree(arrival: string, departure: string, ranges: Range[]): boolean {
  return !ranges.some((range) => range.start < departure && arrival < range.end);
}

/** Vrai si `day` peut servir de départ pour une arrivée déjà choisie. */
export function isValidDeparture(arrival: string | null, day: string, ranges: Range[]): boolean {
  return Boolean(arrival) && day > arrival! && isStayFree(arrival!, day, ranges);
}

/**
 * Applique un clic sur `day` : complète le séjour si c'est un départ valide,
 * sinon recommence avec `day` comme arrivée (ou efface si ce jour est occupé).
 */
export function nextSelection(current: Selection, day: string, ranges: Range[]): Selection {
  const { arrival, departure } = current;
  if (!departure && isValidDeparture(arrival, day, ranges)) return { arrival, departure: day };
  return isBooked(day, ranges) ? { arrival: null, departure: null } : { arrival: day, departure: null };
}

export function nightsBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}
