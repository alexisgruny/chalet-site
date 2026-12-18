import { AlertTriangle } from "lucide-react";
import { getLongSyncFailures } from "@/lib/syncHealth";

const dateTime = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

/** Bandeau rouge quand un calendrier importé ne se synchronise plus depuis plus de 24 h. */
export default async function SyncAlert() {
  const failures = await getLongSyncFailures().catch(() => []);
  if (failures.length === 0) return null;

  return (
    <div role="alert" className="flex gap-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-red-900">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
      <div className="space-y-1 text-sm">
        {failures.map(({ source, since }) => (
          <p key={source} className="font-semibold">
            {source === "configuration"
              ? `La synchronisation des calendriers est en panne depuis le ${dateTime.format(new Date(since))}.`
              : `Le calendrier ${source} ne se synchronise plus depuis le ${dateTime.format(new Date(since))}.`}
          </p>
        ))}
        <p>
          Les réservations faites depuis n&apos;apparaissent pas sur le site. Vérifiez vos disponibilités avant
          d&apos;accepter une demande. Cause la plus fréquente&nbsp;: le lien d&apos;export iCal a été régénéré.
          Envoyez le nouveau lien à votre webmaster.
        </p>
      </div>
    </div>
  );
}
