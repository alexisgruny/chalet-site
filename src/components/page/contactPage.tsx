import ContactForm from "@/components/section/contactForm";
import { getPublicAvailability } from "@/lib/availability";
import type { Lang } from "@/lib/i18n";
import { scheduleSyncIfStale } from "@/lib/syncTrigger";

export type ContactSearchParams = Promise<Record<string, string | string[] | undefined>>;

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

function isValidDay(value: unknown): value is string {
  if (typeof value !== "string" || !ISO_DAY.test(value)) return false;
  return new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);
}

export default async function ContactPage({
  lang,
  searchParams,
}: {
  lang: Lang;
  searchParams: ContactSearchParams;
}) {
  const { arrival, departure } = await searchParams;
  // Dates transmises par le calendrier de /tarifs ; ignorées si invalides.
  const initialDates =
    isValidDay(arrival) && isValidDay(departure) && departure > arrival ? { arrival, departure } : undefined;

  const calendar = await getPublicAvailability();
  scheduleSyncIfStale();

  return <ContactForm lang={lang} initialDates={initialDates} calendar={calendar ?? undefined} />;
}
