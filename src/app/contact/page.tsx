import ContactForm from "./contactForm";
import { getPublicAvailability } from "@/lib/availability";
import { scheduleSyncIfStale } from "@/lib/syncTrigger";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Contact et réservation",
  description:
    "Contactez les propriétaires du Chalet Jaïa à Gérardmer pour poser une question ou demander une réservation pour votre séjour dans les Vosges.",
  path: "/contact",
});

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

function isValidDay(value: unknown): value is string {
  if (typeof value !== "string" || !ISO_DAY.test(value)) return false;
  return new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { arrival, departure } = await searchParams;
  // Dates transmises par le calendrier de /tarifs ; ignorées si invalides.
  const initialDates =
    isValidDay(arrival) && isValidDay(departure) && departure > arrival ? { arrival, departure } : undefined;

  const calendar = await getPublicAvailability();
  scheduleSyncIfStale();

  return <ContactForm initialDates={initialDates} calendar={calendar ?? undefined} />;
}
