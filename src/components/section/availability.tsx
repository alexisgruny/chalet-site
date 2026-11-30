import Link from "next/link";
import { getPublicAvailability } from "@/lib/availability";
import AvailabilityCalendar from "./availabilityCalendar";

/** Calendrier des disponibilités (dates importées de SuperHote/Airbnb + réservations directes). */
export default async function Availability({ className = "section-beige" }: { className?: string }) {
  const availability = await getPublicAvailability();

  return (
    <section id="disponibilites" className={`scroll-mt-20 ${className}`}>
      <div className="container-section">
        <h2 className="title-section-beige">Disponibilités</h2>
        <p className="text-muted mb-8 max-w-2xl">
          Sélectionnez vos dates d&apos;arrivée et de départ, puis envoyez-nous votre demande : nous vous
          confirmons la disponibilité par email.
        </p>

        {availability ? (
          <AvailabilityCalendar ranges={availability.ranges} today={availability.today} showContactLink />
        ) : (
          <>
            <div className="card text-body-sm">
              Le calendrier est momentanément indisponible. Contactez-nous pour connaître les dates libres.
            </div>
            <div className="mt-8 text-center">
              <Link href="/contact" className="btn-primary min-h-12 text-sm">
                Demander mes dates
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
