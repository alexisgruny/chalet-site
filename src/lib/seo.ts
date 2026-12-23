import type { Metadata } from "next";
import { otherLang, type Lang, type Translations } from "@/lib/i18n";
import { ROUTES, type RouteKey } from "@/lib/routes";

// Adresse finale du site : chaletjaia.fr redirige (308) vers www. Les URL canoniques doivent pointer ici.
export const SITE_URL = "https://www.chaletjaia.fr";

/** Variantes du nom tapées dans Google (déclarées dans les données structurées). */
export const BRAND_ALIASES = ["Chalet Jaia", "Chalet-Jaia", "ChaletJaia", "Chalet Jaïa Gérardmer"];
export const SOCIAL_IMAGE = "/chalet-jaia-social.jpg";

const OG_LOCALES: Translations<string> = { fr: "fr_FR", en: "en_GB" };
const SOCIAL_IMAGE_ALT: Translations<string> = {
  fr: "Le Chalet Jaïa, location de vacances à Gérardmer",
  en: "Chalet Jaïa, holiday rental in Gérardmer",
};

/**
 * Balises hreflang : elles relient les deux versions d'une page pour Google.
 * x-default (visiteurs ni francophones ni anglophones : Allemands, Néerlandais…) pointe vers l'anglais.
 */
export function languageAlternates(route: RouteKey) {
  const { fr, en } = ROUTES[route];
  return { fr, en, "x-default": en };
}

type PageMetadata = {
  title: string;
  description: string;
  route: RouteKey;
  lang: Lang;
};

export function createPageMetadata({ title, description, route, lang }: PageMetadata): Metadata {
  const path = ROUTES[route][lang];
  const fullTitle = route === "home" ? title : `${title} — Chalet Jaïa`;

  return {
    title,
    description,
    alternates: { canonical: path, languages: languageAlternates(route) },
    openGraph: {
      type: "website",
      locale: OG_LOCALES[lang],
      alternateLocale: OG_LOCALES[otherLang(lang)],
      url: path,
      siteName: "Chalet Jaïa",
      title: fullTitle,
      description,
      images: [{ url: SOCIAL_IMAGE, width: 1200, height: 630, alt: SOCIAL_IMAGE_ALT[lang] }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [SOCIAL_IMAGE],
    },
  };
}
