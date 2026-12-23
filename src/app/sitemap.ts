import type { MetadataRoute } from "next";
import type { Lang } from "@/lib/i18n";
import { ROUTES, type RouteKey } from "@/lib/routes";
import { SITE_URL, languageAlternates } from "@/lib/seo";

const LANGS: Lang[] = ["fr", "en"];

const pages: {
  route: RouteKey;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  priority: number;
}[] = [
  { route: "home", changeFrequency: "monthly", priority: 1 },
  { route: "chalet", changeFrequency: "monthly", priority: 0.9 },
  { route: "pricing", changeFrequency: "monthly", priority: 0.8 },
  { route: "gallery", changeFrequency: "monthly", priority: 0.7 },
  { route: "location", changeFrequency: "yearly", priority: 0.6 },
  { route: "contact", changeFrequency: "yearly", priority: 0.5 },
  { route: "legal", changeFrequency: "yearly", priority: 0.2 },
  { route: "privacy", changeFrequency: "yearly", priority: 0.2 },
];

const absoluteUrl = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;

export default function sitemap(): MetadataRoute.Sitemap {
  return LANGS.flatMap((lang) =>
    pages.map(({ route, ...metadata }) => ({
      url: absoluteUrl(ROUTES[route][lang]),
      ...metadata,
      alternates: {
        languages: Object.fromEntries(
          Object.entries(languageAlternates(route)).map(([key, path]) => [key, absoluteUrl(path)]),
        ),
      },
    })),
  );
}
