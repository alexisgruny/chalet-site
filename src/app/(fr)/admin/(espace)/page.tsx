import { requireAdmin } from "@/lib/adminAuth";
import Link from "next/link";
import { CalendarDays, Euro, ExternalLink, Images, RefreshCw } from "lucide-react";
import { getDirectBookings, getExternalCalendars } from "@/lib/calendar";
import { getGalleryFresh, getPricingFresh } from "@/lib/content";
import { parisToday } from "@/lib/icalImport";
import { formatEuro } from "@/lib/pricing";
import SyncAlert from "./syncAlert";

const dateTime = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

export default async function AdminHome() {
  // Le layout et la page sont rendus en parallèle : chaque page vérifie elle-même la session.
  await requireAdmin();
  const today = parisToday();
  const [direct, external, photos, pricing] = await Promise.all([
    getDirectBookings(),
    getExternalCalendars(),
    getGalleryFresh(),
    getPricingFresh(),
  ]);
  const upcoming = direct.filter((booking) => booking.end > today).length;
  const lastSync = external.map((calendar) => calendar.syncedAt).sort().at(-1);
  const prices = pricing.seasons.map((season) => season.week);

  const cards = [
    {
      href: "/admin/calendrier",
      icon: CalendarDays,
      title: "Calendrier",
      text: "Bloquer des dates pour une réservation directe ou une indisponibilité.",
      detail: `${upcoming} réservation${upcoming > 1 ? "s" : ""} directe${upcoming > 1 ? "s" : ""} à venir`,
    },
    {
      href: "/admin/tarifs",
      icon: Euro,
      title: "Tarifs",
      text: "Modifier les prix par saison, le forfait ménage et les suppléments.",
      detail: `Semaine de ${formatEuro(Math.min(...prices))} à ${formatEuro(Math.max(...prices))}`,
    },
    {
      href: "/admin/photos",
      icon: Images,
      title: "Photos",
      text: "Ajouter, classer, réordonner ou retirer des photos de la galerie.",
      detail: `${photos.length} photos en ligne`,
    },
  ];

  return (
    <div className="space-y-8">
      <SyncAlert />
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-[#3a4b3c]">Bonjour 👋</h1>
        <p className="text-muted mt-1">Que souhaitez-vous modifier sur le site&nbsp;?</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map(({ href, icon: Icon, title, text, detail }) => (
          <Link key={href} href={href} className="card group flex flex-col gap-3 transition hover:shadow-md hover:ring-2 hover:ring-[#3a4b3c]">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3a4b3c] text-[#EBE2D6]">
              <Icon size={24} />
            </span>
            <h2 className="text-xl font-bold text-[#3a4b3c]">{title}</h2>
            <p className="text-body-sm">{text}</p>
            <p className="mt-auto text-sm font-semibold text-[#3a4b3c]">{detail} →</p>
          </Link>
        ))}
      </div>

      <div className="flex flex-col gap-3 text-sm text-[#3a4b3c]/70 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2">
          <RefreshCw size={15} />
          {lastSync
            ? `Dernière synchronisation SuperHote : ${dateTime.format(new Date(lastSync))}`
            : "Pas encore de synchronisation SuperHote."}
        </p>
        <Link href="/" className="inline-flex items-center gap-2 font-semibold text-[#3a4b3c] hover:underline">
          Voir le site <ExternalLink size={15} />
        </Link>
      </div>
    </div>
  );
}
