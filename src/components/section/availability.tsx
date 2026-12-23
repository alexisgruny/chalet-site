import Link from "next/link";
import { getPublicAvailability } from "@/lib/availability";
import type { Lang, Translations } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";
import { scheduleSyncIfStale } from "@/lib/syncTrigger";
import { toneClasses, type Tone } from "@/lib/tone";
import AvailabilityCalendar from "./availabilityCalendar";

const TEXTS: Translations<{ title: string; intro: string; unavailable: string; askDates: string }> = {
  fr: {
    title: "Disponibilités",
    intro:
      "Sélectionnez vos dates d'arrivée et de départ, puis envoyez-nous votre demande : nous vous confirmons la disponibilité par email.",
    unavailable: "Le calendrier est momentanément indisponible. Contactez-nous pour connaître les dates libres.",
    askDates: "Demander mes dates",
  },
  en: {
    title: "Availability",
    intro:
      "Select your arrival and departure dates, then send us your request: we will confirm availability by email.",
    unavailable: "The calendar is temporarily unavailable. Contact us to find out which dates are free.",
    askDates: "Request my dates",
  },
};

/** Calendrier des disponibilités (dates importées de SuperHote/Airbnb + réservations directes). */
export default async function Availability({ tone = "beige", lang }: { tone?: Tone; lang: Lang }) {
  const availability = await getPublicAvailability();
  scheduleSyncIfStale();
  const t = toneClasses(tone);
  const texts = TEXTS[lang];

  return (
    <section id="disponibilites" className={`scroll-mt-20 ${t.section}`}>
      <div className="container-section">
        <h2 className={t.title}>{texts.title}</h2>
        <p className={`${t.muted} mb-8 max-w-2xl`}>
          {texts.intro}
        </p>

        {availability ? (
          <AvailabilityCalendar ranges={availability.ranges} today={availability.today} lang={lang} showContactLink onDark={t.green} />
        ) : (
          <>
            <div className="card text-body-sm">
              {texts.unavailable}
            </div>
            <div className="mt-8 text-center">
              <Link href={ROUTES.contact[lang]} className={`${t.green ? "btn-secondary" : "btn-primary"} min-h-12 text-sm`}>
                {texts.askDates}
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
