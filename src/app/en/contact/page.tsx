import ContactPage, { type ContactSearchParams } from "@/components/page/contactPage";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Contact and booking",
  description:
    "Contact the owners of Chalet Jaïa in Gérardmer to ask a question or send a booking request for your stay in the Vosges mountains.",
  route: "contact",
  lang: "en",
});

export default function Page({ searchParams }: { searchParams: ContactSearchParams }) {
  return <ContactPage lang="en" searchParams={searchParams} />;
}
