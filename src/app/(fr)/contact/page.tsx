import ContactPage, { type ContactSearchParams } from "@/components/page/contactPage";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Contact et réservation",
  description:
    "Contactez les propriétaires du Chalet Jaïa à Gérardmer pour poser une question ou demander une réservation pour votre séjour dans les Vosges.",
  route: "contact",
  lang: "fr",
});

export default function Page({ searchParams }: { searchParams: ContactSearchParams }) {
  return <ContactPage lang="fr" searchParams={searchParams} />;
}
