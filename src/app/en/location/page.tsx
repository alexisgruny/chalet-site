import LocationPage from "@/components/page/locationPage";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Location and directions in Gérardmer, Vosges",
  description:
    "Plan your trip to Chalet Jaïa in Gérardmer: directions by car, train and plane, distances to the lake, ski slopes and stations, and parking information.",
  route: "location",
  lang: "en",
});

export default function Page() {
  return <LocationPage lang="en" />;
}
