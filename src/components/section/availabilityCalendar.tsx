"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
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
}

const WEEKDAYS = ["L", "M", "M", "J", "V", "S", "D"];
const monthFormatter = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
const dayFormatter = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" });

const pad = (n: number) => String(n).padStart(2, "0");
const isoDay = (year: number, month: number, day: number) => `${year}-${pad(month + 1)}-${pad(day)}`;
const formatDay = (day: string) => dayFormatter.format(new Date(`${day}T00:00:00Z`));

function Month({
  year,
  month,
  ranges,
  today,
  selection,
  onSelect,
}: {
  year: number;
  month: number;
  ranges: Range[];
  today: string;
  selection: Selection;
  onSelect: (day: string) => void;
}) {
  const firstWeekday = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7; // lundi = 0
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const label = monthFormatter.format(new Date(Date.UTC(year, month, 1)));
  const { arrival, departure } = selection;
  const choosingDeparture = Boolean(arrival && !departure);

  return (
    <div className="card p-4 sm:p-5">
      <h3 className="mb-3 text-center font-bold capitalize text-[#3a4b3c]">{label}</h3>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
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
          const past = day < today;
          const booked = !past && isBooked(day, ranges);
          // Un jour occupé reste cliquable comme jour de départ (départ le matin, arrivée suivante l'après-midi).
          const validDeparture = choosingDeparture && isValidDeparture(arrival, day, ranges);
          const clickable = !past && (!booked || validDeparture);
          const isEdge = day === arrival || day === departure;
          const inStay = arrival && departure && day > arrival && day < departure;
          const state = past ? "passé" : booked ? "occupé" : "disponible";

          let tone = "bg-[#EBE2D6]/60 font-medium text-[#3a4b3c] hover:bg-[#3a4b3c]/20";
          if (past) tone = "text-[#3a4b3c]/25";
          else if (isEdge) tone = "bg-[#3a4b3c] font-bold text-[#EBE2D6]";
          else if (inStay) tone = "bg-[#3a4b3c]/30 font-medium text-[#3a4b3c]";
          else if (booked) tone = validDeparture
            ? "bg-[#3a4b3c]/15 text-[#3a4b3c]/60 hover:bg-[#3a4b3c]/25"
            : "bg-[#3a4b3c]/15 text-[#3a4b3c]/40 line-through";

          return (
            <button
              key={day}
              type="button"
              disabled={!clickable}
              onClick={() => onSelect(day)}
              title={state}
              aria-label={`${index + 1} ${label} : ${state}`}
              aria-pressed={isEdge || undefined}
              className={`flex aspect-square items-center justify-center rounded-lg text-sm transition disabled:cursor-default ${tone} ${
                day === today && !isEdge ? "ring-2 ring-[#3a4b3c]" : ""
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

export default function AvailabilityCalendar({ ranges, today, monthsAhead = 12 }: Props) {
  const [offset, setOffset] = useState(0);
  const [selection, setSelection] = useState<Selection>({ arrival: null, departure: null });
  const [todayYear, todayMonth] = today.split("-").map(Number);
  const { arrival, departure } = selection;

  // Deux mois affichés (un seul sur mobile) : offset et offset + 1.
  const months = [offset, offset + 1].map((delta) => {
    const date = new Date(Date.UTC(todayYear, todayMonth - 1 + delta, 1));
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() };
  });

  const nights = arrival && departure ? nightsBetween(arrival, departure) : 0;
  const contactHref =
    arrival && departure ? `/contact?arrival=${arrival}&departure=${departure}#formulaire` : "/contact";

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setOffset((value) => Math.max(0, value - 1))}
          disabled={offset === 0}
          className="btn-primary h-10 w-10 !p-0 disabled:opacity-30"
          aria-label="Mois précédent"
        >
          <ChevronLeft size={18} />
        </button>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#3a4b3c]/70">
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded bg-[#EBE2D6]/60 ring-1 ring-[#3a4b3c]/20" /> Disponible
          </span>
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded bg-[#3a4b3c]/15" /> Occupé
          </span>
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded bg-[#3a4b3c]" /> Votre séjour
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOffset((value) => Math.min(monthsAhead - 2, value + 1))}
          disabled={offset >= monthsAhead - 2}
          className="btn-primary h-10 w-10 !p-0 disabled:opacity-30"
          aria-label="Mois suivant"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {months.map(({ year, month }, index) => (
          <div key={`${year}-${month}`} className={index === 1 ? "hidden md:block" : ""}>
            <Month
              year={year}
              month={month}
              ranges={ranges}
              today={today}
              selection={selection}
              onSelect={(day) => setSelection((current) => nextSelection(current, day, ranges))}
            />
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col items-center gap-3 text-center" aria-live="polite">
        <p className="text-sm text-[#3a4b3c]/80">
          {!arrival && "Cliquez sur votre date d'arrivée, puis sur votre date de départ."}
          {arrival && !departure && <>Arrivée le <strong>{formatDay(arrival)}</strong> — choisissez la date de départ.</>}
          {arrival && departure && (
            <>
              Du <strong>{formatDay(arrival)}</strong> au <strong>{formatDay(departure)}</strong> · {nights}{" "}
              nuit{nights > 1 ? "s" : ""}
              {nights < 2 && <span className="block text-xs text-[#3a4b3c]/60">Séjour de 2 nuits minimum.</span>}
            </>
          )}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={contactHref} className="btn-primary min-h-12 text-sm">
            {arrival && departure ? "Demander ces dates" : "Demander mes dates"}
          </Link>
          {arrival && (
            <button
              type="button"
              onClick={() => setSelection({ arrival: null, departure: null })}
              className="rounded-full px-5 py-3 text-sm font-semibold text-[#3a4b3c] underline-offset-4 hover:underline"
            >
              Effacer
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
