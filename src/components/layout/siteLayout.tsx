import "@/styles/globals.css";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import type { Metadata } from "next";
import type { Lang, Translations } from "@/lib/i18n";
import { BRAND_ALIASES, SITE_URL, SOCIAL_IMAGE, createPageMetadata } from "@/lib/seo";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

const HOME_METADATA: Translations<{
  title: string;
  description: string;
  /** Versions courtes pour les aperçus de partage (Facebook, X). */
  openGraph: string;
  twitter: string;
}> = {
  fr: {
    title: "Chalet Jaïa — Location de chalet à Gérardmer, Vosges",
    description:
      "Louez le Chalet Jaïa, chalet de 83 m² pour 6 personnes à Gérardmer dans les Vosges, à 8 minutes du lac et des pistes. Équipements, tarifs et disponibilités en ligne.",
    openGraph:
      "Louez le Chalet Jaïa à Gérardmer : chalet de 83 m² pour 6 personnes, à 8 minutes en voiture du lac et des pistes.",
    twitter: "Chalet de 83 m² pour 6 personnes à Gérardmer, à 8 minutes en voiture du lac et des pistes.",
  },
  en: {
    title: "Chalet Jaïa — Holiday chalet to rent in Gérardmer, Vosges",
    description:
      "Rent Chalet Jaïa, an 83 m² holiday chalet for 6 guests in Gérardmer, in the Vosges mountains of France, 8 minutes from the lake and the ski slopes. Amenities, rates and availability online.",
    openGraph:
      "Rent Chalet Jaïa in Gérardmer: an 83 m² chalet for 6 guests, 8 minutes by car from the lake and the ski slopes.",
    twitter: "83 m² chalet for 6 guests in Gérardmer, France, 8 minutes by car from the lake and the ski slopes.",
  },
};

/** Métadonnées par défaut d'une langue (celles de l'accueil, complétées par chaque page). */
export function createSiteMetadata(lang: Lang): Metadata {
  const { title, description, openGraph, twitter } = HOME_METADATA[lang];
  const base = createPageMetadata({ title, description, route: "home", lang });
  return {
    ...base,
    openGraph: { ...base.openGraph, description: openGraph },
    twitter: { ...base.twitter, description: twitter },
    title: { default: title, template: "%s — Chalet Jaïa" },
    metadataBase: new URL(SITE_URL),
    robots: { index: true, follow: true },
  };
}

const FACEBOOK_URL = "https://www.facebook.com/share/19bM1jPtwt/";

const JSON_LD_TEXTS: Translations<{
  description: string;
  region: string;
  priceRange: string;
  amenities: string[];
}> = {
  fr: {
    description:
      "Chalet de vacances de 83 m² à Gérardmer, dans les Vosges, pour 6 personnes : 2 chambres et un coin montagne, poêle à pellets, à 8 minutes en voiture du lac et des pistes.",
    region: "Massif des Vosges",
    priceRange: "À partir de 450 € le week-end",
    amenities: [
      "WiFi",
      "Parking privé gratuit",
      "Borne de recharge électrique",
      "Poêle à pellets",
      "Climatisation",
      "Local à skis et vélos",
    ],
  },
  en: {
    description:
      "83 m² holiday chalet in Gérardmer, in the Vosges mountains of France, for 6 guests: 2 bedrooms and a mountain nook, pellet stove, 8 minutes by car from the lake and the ski slopes.",
    region: "Vosges mountains",
    priceRange: "From €450 per weekend",
    amenities: [
      "WiFi",
      "Free private parking",
      "Electric vehicle charging point",
      "Pellet stove",
      "Air conditioning",
      "Ski and bike storage room",
    ],
  },
};

// Données structurées : le logement (LodgingBusiness) et le site (WebSite, pour le nom affiché
// dans Google). alternateName couvre les variantes tapées : Chalet Jaia, Chalet-Jaia, ChaletJaia…
// Les @id sont communs aux deux langues : c'est le même chalet et le même site.
function createJsonLd(lang: Lang) {
  const texts = JSON_LD_TEXTS[lang];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        "name": "Chalet Jaïa",
        "alternateName": BRAND_ALIASES,
        "url": `${SITE_URL}/`,
        "inLanguage": ["fr-FR", "en-GB"],
      },
      {
        // Pas de "VacationRental" : réservé aux partenaires de réservation de Google, il exige
        // coordonnées GPS exactes, identifiant d'annonce, 8 photos… (signalé invalide dans Search Console).
        "@type": "LodgingBusiness",
        "@id": `${SITE_URL}/#chalet`,
        "name": "Chalet Jaïa",
        "alternateName": BRAND_ALIASES,
        "description": texts.description,
        "url": `${SITE_URL}/`,
        "image": [`${SITE_URL}${SOCIAL_IMAGE}`],
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Gérardmer",
          "addressRegion": "Vosges",
          "postalCode": "88400",
          "addressCountry": "FR",
        },
        "containedInPlace": { "@type": "Place", "name": texts.region },
        "email": "chaletjaia@gmail.com",
        "sameAs": [FACEBOOK_URL],
        "priceRange": texts.priceRange,
        "numberOfRooms": 2,
        "occupancy": { "@type": "QuantitativeValue", "maxValue": 6 },
        "petsAllowed": false,
        "checkinTime": "16:00",
        "checkoutTime": "10:00",
        "amenityFeature": texts.amenities.map((name) => ({
          "@type": "LocationFeatureSpecification",
          name,
          "value": true,
        })),
      },
    ],
  };
}

/** Structure commune à toutes les pages, utilisée par le layout racine de chaque langue. */
export default function SiteLayout({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang}>
      {/* La règle vise l'ancien dossier pages/ ; ici, <head> est bien celui d'un layout racine. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(createJsonLd(lang)).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body>
        <Navbar lang={lang} />
        <main className="min-h-screen pt-16">
          {children}
        </main>
        <Footer lang={lang} />
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
