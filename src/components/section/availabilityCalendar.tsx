"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarCheck, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Lang, Translations } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";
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
  lang: Lang;
  /** Nombre de mois consultables à partir du mois courant. */
  monthsAhead?: number;
  /** Sélection de départ (ex. dates reçues dans l'URL). */
  initialSelection?: Selection;
  /** Appelé à chaque changement de sélection (mode formulaire). */
  onChange?: (selection: Selection) => void;
  /** Affiche le bouton « Demander ces dates » vers /contact (mode vitrine). */
  showContactLink?: boolean;
  /** Variante sans cartes, pour s'intégrer dans un formulaire déjà encadré. */
  compact?: boolean;
  /** Posé sur une section verte : navigation et légende en clair. */
  onDark?: boolean;
}

type DayState = "past" | "booked" | "unavailable" | "free";

const TEXTS: Translations<{
  locale: string;
  weekdays: string[];
  /** Entre la date et son état, lu par les lecteurs d'écran. */
  separator: string;
  yourArrival: string;
  yourDeparture: string;
  possibleDeparture: string;
  states: Record<DayState, string>;
  previousMonth: string;
  nextMonth: string;
  free: string;
  booked: string;
  yourStay: string;
  chooseArrival: string;
  chooseArrivalHint: string;
  arrivalOn: string;
  chooseDeparture: string;
  from: string;
  to: string;
  summary: (nights: number) => string;
  nextFreeDates: string;
  clear: string;
  askTheseDates: string;
  askBooking: string;
}> = {
  fr: {
    locale: "fr-FR",
    weekdays: ["L", "M", "M", "J", "V", "S", "D"],
    separator: " : ",
    yourArrival: "votre arrivée",
    yourDeparture: "votre départ",
    possibleDeparture: "départ possible",
    states: {
      past: "passé",
      booked: "occupé",
      unavailable: `indisponible (${MIN_NIGHTS} nuits minimum)`,
      free: "disponible",
    },
    previousMonth: "Mois précédent",
    nextMonth: "Mois suivant",
    free: "Libre",
    booked: "Occupé",
    yourStay: "Votre séjour",
    chooseArrival: "Choisissez votre date d'arrivée",
    chooseArrivalHint: `puis votre date de départ · ${MIN_NIGHTS} nuits minimum`,
    arrivalOn: "Arrivée le",
    chooseDeparture: "Choisissez maintenant votre date de départ",
    from: "Du",
    to: "au",
    summary: (nights) => `${nights} nuit${nights > 1 ? "s" : ""} · disponibilité confirmée par retour d'email`,
    nextFreeDates: "Prochaines dates libres",
    clear: "Effacer",
    askTheseDates: "Demander ces dates",
    askBooking: "Demander une réservation",
  },
  en: {
    locale: "en-GB",
    weekdays: ["M", "T", "W", "T", "F", "S", "S"],
    separator: ": ",
    yourArrival: "your arrival",
    yourDeparture: "your departure",
    possibleDeparture: "possible departure",
    states: {
      past: "past",
      booked: "booked",
      unavailable: `unavailable (${MIN_NIGHTS} nights minimum)`,
      free: "available",
    },
    previousMonth: "Previous month",
    nextMonth: "Next month",
    free: "Available",
    booked: "Booked",
    yourStay: "Your stay",
    chooseArrival: "Choose your arrival date",
    chooseArrivalHint: `then your departure date · ${MIN_NIGHTS} nights minimum`,
    arrivalOn: "Arriving",
    chooseDeparture: "Now choose your departure date",
    from: "From",
    to: "to",
    summary: (nights) => `${nights} night${nights > 1 ? "s" : ""} · availability confirmed by email`,
    nextFreeDates: "Next available dates",
    clear: "Clear",
    askTheseDates: "Request these dates",
    askBooking: "Request a booking",
  },
};

const createFormatters = (locale: string) => ({
  month: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }),
  day: new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" }),
});
const FORMATTERS = { fr: createFormatters(TEXTS.fr.locale), en: createFormatters(TEXTS.en.locale) };

const pad = (n: number) => String(n).padStart(2, "0");
const isoDay = (year: number, month: number, day: number) => `${year}-${pad(month + 1)}-${pad(day)}`;
const formatDay = (day: string, lang: Lang) => FORMATTERS[lang].day.format(new Date(`${day}T00:00:00Z`));

/** Nombre de mois entre le mois de `from` et celui de `to`. */
function monthDelta(from: string, to: string) {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  return (ty - fy) * 12 + (tm - fm);
}

function Month({
  lang,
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
  lang: Lang;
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
  const texts = TEXTS[lang];
  const firstWeekday = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7; // lundi = 0
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const label = FORMATTERS[lang].month.format(new Date(Date.UTC(year, month, 1)));
  const { arrival, departure } = selection;
  const choosingDeparture = arrival !== null && departure === null;
  // Fin de séjour affichée : départ choisi, ou jour survolé s'il est un départ valide.
  const previewEnd =
    departure ?? (choosingDeparture && hoverDay && isValidDeparture(arrival, hoverDay, ranges) ? hoverDay : null);

  return (
    <div className={compact ? "" : "card p-4 sm:p-5"}>
      <h3 className="mb-3 text-center font-bold capitalize text-[#3a4b3c]">{label}</h3>
      <div className="grid grid-cols-7 gap-1 text-center text-xs" onMouseLeave={() => onHover(null)}>
        {texts.weekdays.map((weekday, index) => (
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
            ? texts.yourArrival
            : isDeparture && departure
              ? texts.yourDeparture
              : validDeparture
                ? texts.possibleDeparture
                : texts.states[state];

          return (
            <button
              key={day}
              type="button"
              disabled={!clickable}
              onClick={() => onSelect(day)}
              onMouseEnter={() => onHover(day)}
              onFocus={() => onHover(day)}
              title={description}
              aria-label={`${index + 1} ${label}${texts.separator}${description}`}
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
  lang,
  monthsAhead = 12,
  initialSelection = EMPTY_SELECTION,
  onChange,
  showContactLink = false,
  compact = false,
  onDark = false,
}: Props) {
  const texts = TEXTS[lang];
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
  const query = arrival && departure ? `?arrival=${arrival}&departure=${departure}` : "";
  const contactHref = `${ROUTES.contact[lang]}${query}#formulaire`;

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
          aria-label={texts.previousMonth}
        >
          <ChevronLeft size={18} />
        </button>
        <div className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs ${onDark ? "text-white/80" : "text-[#3a4b3c]/70"}`}>
          <span className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded bg-[#EBE2D6] ring-1 ring-[#3a4b3c]/20" /> {texts.free}
          </span>
          <span className="flex items-center gap-1.5">
            <span className={`h-3.5 w-3.5 rounded ${onDark ? "bg-white/25" : "bg-[#3a4b3c]/10"} ${chipRing}`} /> {texts.booked}
          </span>
          <span className="flex items-center gap-1.5">
            <span className={`h-3.5 w-3.5 rounded bg-[#3a4b3c] ${chipRing}`} /> {texts.yourStay}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOffset((value) => clampOffset(value + 1))}
          disabled={offset >= maxOffset}
          className={navButton}
          aria-label={texts.nextMonth}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        {months.map(({ year, month }, index) => (
          <div key={`${year}-${month}`} className={index === 1 ? "hidden md:block" : ""}>
            <Month
              lang={lang}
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
              <p className="font-semibold">{texts.chooseArrival}</p>
              <p className="text-xs text-[#3a4b3c]/60">{texts.chooseArrivalHint}</p>
            </>
          )}
          {arrival && !departure && (
            <>
              <p>
                {texts.arrivalOn} <strong>{formatDay(arrival, lang)}</strong>
              </p>
              <p className="text-xs text-[#3a4b3c]/60">{texts.chooseDeparture}</p>
            </>
          )}
          {arrival && departure && (
            <>
              <p>
                {texts.from} <strong>{formatDay(arrival, lang)}</strong> {texts.to}{" "}
                <strong>{formatDay(departure, lang)}</strong>
              </p>
              <p className="text-xs text-[#3a4b3c]/60">
                {texts.summary(nights)}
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
              <CalendarCheck size={16} /> {texts.nextFreeDates}
            </button>
          )}
          {arrival && (
            <button
              type="button"
              onClick={() => update(EMPTY_SELECTION)}
              className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-[#3a4b3c]/70 transition hover:text-[#3a4b3c]"
            >
              <X size={15} /> {texts.clear}
            </button>
          )}
          {showContactLink && (
            <Link href={contactHref} className="btn-primary min-h-11 text-sm">
              {arrival && departure ? texts.askTheseDates : texts.askBooking}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
