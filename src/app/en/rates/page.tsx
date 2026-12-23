import PricingPage from "@/components/page/pricingPage";
import { createPageMetadata } from "@/lib/seo";

// Régénérée au plus toutes les 15 min, et immédiatement après une modification dans l'admin.
export const revalidate = 900;

export const metadata = createPageMetadata({
  title: "Chalet rental rates in Gérardmer",
  description:
    "Rental rates for Chalet Jaïa in Gérardmer: weekly and weekend prices, what is included and booking conditions.",
  route: "pricing",
  lang: "en",
});

export default function Page() {
  return <PricingPage lang="en" />;
}
