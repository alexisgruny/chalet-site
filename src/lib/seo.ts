import type { Metadata } from "next";

// Adresse finale du site : chaletjaia.fr redirige (308) vers www. Les URL canoniques doivent pointer ici.
export const SITE_URL = "https://www.chaletjaia.fr";

/** Variantes du nom tapées dans Google (déclarées dans les données structurées). */
export const BRAND_ALIASES = ["Chalet Jaia", "Chalet-Jaia", "ChaletJaia", "Chalet Jaïa Gérardmer"];
export const SOCIAL_IMAGE = "/chalet-jaia-social.jpg";

type PageMetadata = {
  title: string;
  description: string;
  path: `/${string}` | "/";
};

export function createPageMetadata({
  title,
  description,
  path,
}: PageMetadata): Metadata {
  const fullTitle = path === "/" ? title : `${title} — Chalet Jaïa`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      url: path,
      siteName: "Chalet Jaïa",
      title: fullTitle,
      description,
      images: [
        {
          url: SOCIAL_IMAGE,
          width: 1200,
          height: 630,
          alt: "Le Chalet Jaïa, location de vacances à Gérardmer",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [SOCIAL_IMAGE],
    },
  };
}
