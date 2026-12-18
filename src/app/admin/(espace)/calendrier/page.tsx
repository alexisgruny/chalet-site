import { requireAdmin } from "@/lib/adminAuth";
import { RefreshCw } from "lucide-react";
import { getDirectBookings, getExternalCalendars } from "@/lib/calendar";
import { parisToday } from "@/lib/icalImport";
import { nightsBetween } from "@/lib/stayRange";
import BookingForm from "./bookingForm";
import DeleteBookingButton from "./deleteBookingButton";
import SyncAlert from "../syncAlert";

const dayFormatter = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const dateTime = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});
const formatDay = (day: string) => dayFormatter.format(new Date(`${day}T00:00:00Z`));

function Stay({ start, end }: { start: string; end: string }) {
  const nights = nightsBetween(start, end);
  return (
    <>
      <span className="font-semibold text-[#3a4b3c]">
        {formatDay(start)} → {formatDay(end)}
      </span>
      <span className="text-xs text-[#3a4b3c]/60">
        {nights} nuit{nights > 1 ? "s" : ""}
      </span>
    </>
  );
}

export default async function CalendarAdmin() {
  // Le layout et la page sont rendus en parallèle : chaque page vérifie elle-même la session.
  await requireAdmin();
  const today = parisToday();
  const [direct, external] = await Promise.all([getDirectBookings(), getExternalCalendars()]);
  const upcoming = direct.filter((booking) => booking.end > today);
  const imported = external
    .flatMap((calendar) => calendar.periods)
    .filter((period) => period.end > today)
    .sort((a, b) => a.start.localeCompare(b.start));
  const lastSync = external.map((calendar) => calendar.syncedAt).sort().at(-1);

  return (
    <div className="space-y-8">
      <SyncAlert />
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-[#3a4b3c]">Calendrier</h1>
        <p className="text-muted mt-1 max-w-2xl">
          Bloquez ici les dates d&apos;une réservation prise en direct (téléphone, email…) ou d&apos;une période où le
          chalet n&apos;est pas disponible. Elles apparaissent aussitôt sur le site et sont transmises à SuperHote.
        </p>
      </div>

      <section className="card">
        <h2 className="mb-4 text-lg font-bold text-[#3a4b3c]">Bloquer des dates</h2>
        <BookingForm today={today} />
      </section>

      <section className="card">
        <h2 className="text-lg font-bold text-[#3a4b3c]">Dates bloquées depuis le site</h2>
        <p className="text-body-sm mb-4">Vous pouvez les supprimer si une réservation est annulée.</p>
        {upcoming.length === 0 ? (
          <p className="rounded-xl bg-[#EBE2D6]/50 px-4 py-6 text-center text-sm text-[#3a4b3c]/70">
            Aucune date bloquée à venir.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {upcoming.map((booking) => (
              <li key={booking.id} className="flex items-center justify-between gap-4 py-3">
                <div className="flex min-w-0 flex-col">
                  <Stay start={booking.start} end={booking.end} />
                  {booking.note && <span className="truncate text-sm text-[#3a4b3c]/80">{booking.note}</span>}
                </div>
                <DeleteBookingButton id={booking.id} label={`${formatDay(booking.start)} → ${formatDay(booking.end)}`} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2 className="text-lg font-bold text-[#3a4b3c]">Réservations Airbnb / SuperHote</h2>
        <p className="text-body-sm mb-4">
          Importées automatiquement depuis SuperHote (mises à jour dès qu&apos;un visiteur consulte le calendrier, au plus toutes les 15 minutes) : pour les modifier, passez par SuperHote.
        </p>
        <p className="mb-4 inline-flex items-center gap-1.5 text-xs text-[#3a4b3c]/60">
          <RefreshCw size={12} />
          {lastSync ? `Dernière mise à jour : ${dateTime.format(new Date(lastSync))}` : "Jamais synchronisé"}
        </p>
        {imported.length === 0 ? (
          <p className="rounded-xl bg-[#EBE2D6]/50 px-4 py-6 text-center text-sm text-[#3a4b3c]/70">
            Aucune réservation importée à venir.
          </p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {imported.map((period) => (
              <li key={period.id} className="flex flex-col rounded-xl bg-[#EBE2D6]/40 px-4 py-3">
                <Stay start={period.start} end={period.end} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
