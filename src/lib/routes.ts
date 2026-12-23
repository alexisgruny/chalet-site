import type { Lang, Translations } from "@/lib/i18n";

/** Adresse de chaque page publique dans les deux langues. */
export const ROUTES = {
  home: { fr: "/", en: "/en" },
  chalet: { fr: "/chalet", en: "/en/chalet" },
  gallery: { fr: "/galerie", en: "/en/gallery" },
  pricing: { fr: "/tarifs", en: "/en/rates" },
  location: { fr: "/localisation", en: "/en/location" },
  contact: { fr: "/contact", en: "/en/contact" },
  legal: { fr: "/mentions-legales", en: "/en/legal-notice" },
  privacy: { fr: "/politique-confidentialite", en: "/en/privacy-policy" },
} as const satisfies Record<string, Translations<string>>;

export type RouteKey = keyof typeof ROUTES;

export const navLinks: Translations<{ label: string; href: string }[]> = {
  fr: [
    { label: "Accueil", href: ROUTES.home.fr },
    { label: "Le chalet", href: ROUTES.chalet.fr },
    { label: "Galerie", href: ROUTES.gallery.fr },
    { label: "Tarifs", href: ROUTES.pricing.fr },
    { label: "Accès", href: ROUTES.location.fr },
  ],
  en: [
    { label: "Home", href: ROUTES.home.en },
    { label: "The chalet", href: ROUTES.chalet.en },
    { label: "Gallery", href: ROUTES.gallery.en },
    { label: "Rates", href: ROUTES.pricing.en },
    { label: "Getting here", href: ROUTES.location.en },
  ],
};

/** Même page dans la langue demandée ; l'accueil si la page n'a pas d'équivalent (admin, 404). */
export function translatePath(pathname: string, to: Lang): string {
  const route = Object.values(ROUTES).find(({ fr, en }) => pathname === fr || pathname === en);
  return (route ?? ROUTES.home)[to];
}
