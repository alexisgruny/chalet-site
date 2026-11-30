import Link from "next/link";
import { getPublicAvailability } from "@/lib/availability";
import { isPaymentsEnabled } from "@/lib/payments";
import { toneClasses, type Tone } from "@/lib/tone";
import AvailabilityCalendar from "./availabilityCalendar";

/** Calendrier des disponibilités (dates importées de SuperHote/Airbnb + réservations directes). */
export default async function Availability({ tone = "beige" }: { tone?: Tone }) {
  const availability = await getPublicAvailability();
  const t = toneClasses(tone);

  return (
    <section id="disponibilites" className={`scroll-mt-20 ${t.section}`}>
      <div className="container-section">
        <h2 className={t.title}>Disponibilités</h2>
        <p className={`${t.muted} mb-8 max-w-2xl`}>
          Sélectionnez vos dates d&apos;arrivée et de départ, puis envoyez-nous votre demande : nous vous
          confirmons la disponibilité par email.
        </p>

        {availability ? (
          <AvailabilityCalendar ranges={availability.ranges} today={availability.today} showContactLink bookOnline={isPaymentsEnabled()} onDark={t.green} />
        ) : (
          <>
            <div className="card text-body-sm">
              Le calendrier est momentanément indisponible. Contactez-nous pour connaître les dates libres.
            </div>
            <div className="mt-8 text-center">
              <Link href="/contact" className={`${t.green ? "btn-secondary" : "btn-primary"} min-h-12 text-sm`}>
                Demander mes dates
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
