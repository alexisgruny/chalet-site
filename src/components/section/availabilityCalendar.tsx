"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarCheck, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  EMPTY_SELECTION,
  MIN_NIGHTS,
  canArriveOn,
  firstAvailableArrival,
  isBooked,
  isValidDeparture,
  nextSelection,
  nightsBetween,
  type Range,
  type Selection,
} from "@/lib/stayRange";

interface Props {
  ranges: Range[];
  /** Jour courant (YYYY-MM-DD, heure de Paris), fourni par le serveur pour éviter un écart d'hydratation. */
  today: string;
  /** Nombre de mois consultables à partir du mois courant. */
  monthsAhead?: number;
  /** Sélection de départ (ex. dates reçues dans l'URL). */
  initialSelection?: Selection;
  /** Appelé à chaque changement de sélection (mode formulaire). */
  onChange?: (selection: Selection) => void;
  /** Affiche le bouton « Demander ces dates » vers /contact (mode vitrine). */
  showContactLink?: boolean;
  /** Réservation en ligne active : bouton principal vers /reserver, la demande par email devient secondaire. */
  bookOnline?: boolean;
  /** Variante sans cartes, pour s'intégrer dans un formulaire déjà encadré. */
  compact?: boolean;
  /** Posé sur une section verte : navigation et légende en clair. */
  onDark?: boolean;
}

const WEEKDAYS = ["L", "M", "M", "J", "V", "S", "D"];
const monthFormatter = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
const dayFormatter = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" });

const pad = (n: number) => String(n).padStart(2, "0");
const isoDay = (year: number, month: number, day: number) => `${year}-${pad(month + 1)}-${pad(day)}`;
const formatDay = (day: string) => dayFormatter.format(new Date(`${day}T00:00:00Z`));

/** Nombre de mois entre le mois de `from` et celui de `to`. */
function monthDelta(from: string, to: string) {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  return (ty - fy) * 12 + (tm - fm);
}

type DayState = "past" | "booked" | "unavailable" | "free";

function Month({
  year,
  month,
  ranges,
  today,
  selection,
  hoverDay,
  compact,
  onSelect,
  onHover,
}: {
  year: number;
  month: number;
  ranges: Range[];
  today: string;
  selection: Selection;
  hoverDay: string | null;
  compact: boolean;
  onSelect: (day: string) => void;
  onHover: (day: string | null) => void;
}) {
  const firstWeekday = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7; // lundi = 0
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const label = monthFormatter.format(new Date(Date.UTC(year, month, 1)));
  const { arrival, departure } = selection;
  const choosingDeparture = arrival !== null && departure === null;
  // Fin de séjour affichée : départ choisi, ou jour survolé s'il est un départ valide.
  const previewEnd =
    departure ?? (choosingDeparture && hoverDay && isValidDeparture(arrival, hoverDay, ranges) ? hoverDay : null);

  return (
    <div className={compact ? "" : "card p-4 sm:p-5"}>
      <h3 className="mb-3 text-center font-bold capitalize text-[#3a4b3c]">{label}</h3>
      <div className="grid grid-cols-7 gap-1 text-center text-xs" onMouseLeave={() => onHover(null)}>
        {WEEKDAYS.map((weekday, index) => (
          <span key={index} className="py-1 font-semibold text-[#3a4b3c]/50" aria-hidden>
            {weekday}
          </span>
        ))}
        {Array.from({ length: firstWeekday }, (_, index) => (
          <span key={`empty-${index}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, index) => {
          const day = isoDay(year, month, index + 1);
          let state: DayState = "free";
          if (day < today) state = "past";
          else if (isBooked(day, ranges)) state = "booked";
          else if (!canArriveOn(day, ranges)) state = "unavailable";

          // Un jour occupé reste cliquable comme jour de départ (départ le matin, arrivée suivante l'après-midi).
          const validDeparture = choosingDeparture && isValidDeparture(arrival, day, ranges);
          const clickable = state === "free" || validDeparture;
          const isArrival = day === arrival;
          const isDeparture = day === previewEnd;
          const inStay = arrival !== null && previewEnd !== null && day > arrival && day < previewEnd;

          let tone = "bg-[#EBE2D6]/70 font-medium text-[#3a4b3c] hover:bg-[#3a4b3c]/20";
          if (isArrival || (isDeparture && departure)) tone = "bg-[#3a4b3c] font-bold text-[#EBE2D6]";
          else if (isDeparture) tone = "bg-[#3a4b3c]/70 font-bold text-[#EBE2D6]";
          else if (inStay) tone = "bg-[#3a4b3c]/25 font-medium text-[#3a4b3c]";
          else if (state === "past") tone = "text-[#3a4b3c]/25";
          else if (validDeparture) tone = "bg-[#EBE2D6]/70 font-medium text-[#3a4b3c] hover:bg-[#3a4b3c]/20";
          else if (state === "booked") tone = "bg-[#3a4b3c]/10 text-[#3a4b3c]/35 line-through";
          else if (state === "unavailable" || choosingDeparture) tone = "text-[#3a4b3c]/40";

          const description = isArrival
            ? "votre arrivée"
            : isDeparture && departure
              ? "votre départ"
              : validDeparture
                ? "départ possible"
                : {
                    past: "passé",
                    booked: "occupé",
                    unavailable: `indisponible (${MIN_NIGHTS} nuits minimum)`,
                    free: "disponible",
                  }[state];

          return (
            <button
              key={day}
              type="button"
              disabled={!clickable}
              onClick={() => onSelect(day)}
              onMouseEnter={() => onHover(day)}
              onFocus={() => onHover(day)}
              title={description}
              aria-label={`${index + 1} ${label} : ${description}`}
              aria-pressed={isArrival || (isDeparture && Boolean(departure)) || undefined}
              className={`flex aspect-square min-h-9 items-center justify-center rounded-lg text-sm transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3a4b3c] disabled:cursor-default ${tone} ${
                day === today && !isArrival ? "ring-2 ring-inset ring-[#3a4b3c]/60" : ""
              }`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function AvailabilityCalendar({
  ranges,
  today,
  monthsAhead = 12,
  initialSelection = EMPTY_SELECTION,
  onChange,
  showContactLink = false,
  bookOnline = false,
  compact = false,
  onDark = false,
}: Props) {
  const maxOffset = monthsAhead - 2;
  const clampOffset = (value: number) => Math.min(maxOffset, Math.max(0, value));

  const [selection, setSelection] = useState<Selection>(initialSelection);
  const [offset, setOffset] = useState(() =>
    initialSelection.arrival ? clampOffset(monthDelta(today, initialSelection.arrival)) : 0,
  );
  const [hoverDay, setHoverDay] = useState<string | null>(null);
  const [todayYear, todayMonth] = today.split("-").map(Number);
  const { arrival, departure } = selection;
  const nextFree = firstAvailableArrival(today, ranges);

  function update(next: Selection) {
    setSelection(next);
    onChange?.(next);
  }

  function jumpToNextFree() {
    if (!nextFree) return;
    setOffset(clampOffset(monthDelta(today, nextFree)));
    update({ arrival: nextFree, departure: null });
  }

  // Deux mois affichés (un seul sur mobile) : offset et offset + 1.
  const months = [offset, offset + 1].map((delta) => {
    const date = new Date(Date.UTC(todayYear, todayMonth - 1 + delta, 1));
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() };
  });

  const nights = arrival && departure ? nightsBetween(arrival, departure) : 0;
  const bookHref = arrival && departure ? `/reserver?arrival=${arrival}&departure=${departure}` : "/reserver";
  const contactHref =
    arrival && departure ? `/contact?arrival=${arrival}&departure=${departure}#formulaire` : "/contact#formulaire";

  const navButton = `inline-flex h-10 w-10 items-center justify-center rounded-full transition hover:opacity-90 disabled:opacity-25 ${
    onDark ? "bg-[#EBE2D6] text-[#3a4b3c]" : "bg-[#3a4b3c] text-[#EBE2D6]"
  }`;
  // Sur fond vert, les pastilles de légende ont un contour clair pour rester visibles.
  const chipRing = onDark ? "ring-1 ring-white/60" : "";

  return (
    <div>
      {/* Navigation + légende */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOffset((value) => clampOffset(value - 1))}
          disabled={offset === 0}
          className={navButton}
          aria-label="Mois précédent"
        >
          <ChevronLeft size={18} />
        </button>
        <div className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs ${onDark ? "text-white/80" : "text-[#3a4b3c]/70"}`}>
          <span className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded bg-[#EBE2D6] ring-1 ring-[#3a4b3c]/20" /> Libre
          </span>
          <span className="flex items-center gap-1.5">
            <span className={`h-3.5 w-3.5 rounded ${onDark ? "bg-white/25" : "bg-[#3a4b3c]/10"} ${chipRing}`} /> Occupé
          </span>
          <span className="flex items-center gap-1.5">
            <span className={`h-3.5 w-3.5 rounded bg-[#3a4b3c] ${chipRing}`} /> Votre séjour
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOffset((value) => clampOffset(value + 1))}
          disabled={offset >= maxOffset}
          className={navButton}
          aria-label="Mois suivant"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        {months.map(({ year, month }, index) => (
          <div key={`${year}-${month}`} className={index === 1 ? "hidden md:block" : ""}>
            <Month
              year={year}
              month={month}
              ranges={ranges}
              today={today}
              selection={selection}
              hoverDay={hoverDay}
              compact={compact}
              onSelect={(day) => update(nextSelection(selection, day, ranges))}
              onHover={setHoverDay}
            />
          </div>
        ))}
      </div>

      {/* Récapitulatif */}
      <div
        className={`mt-5 flex flex-col items-center gap-3 rounded-xl p-4 text-center sm:flex-row sm:justify-between sm:text-left ${
          compact ? "bg-[#EBE2D6]/50" : onDark ? "bg-white" : "bg-white/70"
        }`}
        aria-live="polite"
      >
        <div className="text-sm text-[#3a4b3c]">
          {!arrival && (
            <>
              <p className="font-semibold">Choisissez votre date d&apos;arrivée</p>
              <p className="text-xs text-[#3a4b3c]/60">puis votre date de départ · {MIN_NIGHTS} nuits minimum</p>
            </>
          )}
          {arrival && !departure && (
            <>
              <p>
                Arrivée le <strong>{formatDay(arrival)}</strong>
              </p>
              <p className="text-xs text-[#3a4b3c]/60">Choisissez maintenant votre date de départ</p>
            </>
          )}
          {arrival && departure && (
            <>
              <p>
                Du <strong>{formatDay(arrival)}</strong> au <strong>{formatDay(departure)}</strong>
              </p>
              <p className="text-xs text-[#3a4b3c]/60">
                {nights} nuit{nights > 1 ? "s" : ""} · disponibilité confirmée par retour d&apos;email
              </p>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {!arrival && nextFree && (
            <button
              type="button"
              onClick={jumpToNextFree}
              className="inline-flex items-center gap-2 rounded-full border border-[#3a4b3c]/20 bg-white px-4 py-2 text-sm font-semibold text-[#3a4b3c] transition hover:border-[#3a4b3c]/50"
            >
              <CalendarCheck size={16} /> Prochaines dates libres
            </button>
          )}
          {arrival && (
            <button
              type="button"
              onClick={() => update(EMPTY_SELECTION)}
              className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-[#3a4b3c]/70 transition hover:text-[#3a4b3c]"
            >
              <X size={15} /> Effacer
            </button>
          )}
          {showContactLink && bookOnline && (
            <Link href={contactHref} className="rounded-full px-3 py-2 text-sm font-semibold text-[#3a4b3c] underline-offset-4 hover:underline">
              Poser une question
            </Link>
          )}
          {showContactLink && (
            <Link href={bookOnline ? bookHref : contactHref} className="btn-primary min-h-11 text-sm">
              {bookOnline
                ? arrival && departure
                  ? "Réserver ces dates"
                  : "Réserver en ligne"
                : arrival && departure
                  ? "Demander ces dates"
                  : "Demander une réservation"}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
