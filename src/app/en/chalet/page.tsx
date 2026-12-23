import ChaletPage from "@/components/page/chaletPage";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "The chalet: 83 m² for 6 guests in Gérardmer",
  description:
    "Take a look around Chalet Jaïa in Gérardmer: 83 m², sleeps 6, bedrooms, mountain nook, amenities and services for your stay in the Vosges mountains.",
  route: "chalet",
  lang: "en",
});

export default function Page() {
  return <ChaletPage lang="en" />;
}
