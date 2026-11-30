import "@/styles/globals.css";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import type { Metadata } from "next";
import { BRAND_ALIASES, SITE_URL, SOCIAL_IMAGE } from "@/lib/seo";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  title: {
    default: "Chalet Jaïa — Location de chalet à Gérardmer, Vosges",
    template: "%s — Chalet Jaïa",
  },
  description:
    "Louez le Chalet Jaïa, chalet de 83 m² pour 6 personnes à Gérardmer dans les Vosges, à 8 minutes du lac et des pistes. Équipements, tarifs et disponibilités en ligne.",
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Chalet Jaïa — Location de chalet à Gérardmer, Vosges",
    description:
      "Louez le Chalet Jaïa à Gérardmer : chalet de 83 m² pour 6 personnes, à 8 minutes en voiture du lac et des pistes.",
    url: SITE_URL,
    siteName: "Chalet Jaïa",
    locale: "fr_FR",
    type: "website",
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
    title: "Chalet Jaïa — Location de chalet à Gérardmer, Vosges",
    description:
      "Chalet de 83 m² pour 6 personnes à Gérardmer, à 8 minutes en voiture du lac et des pistes.",
    images: [SOCIAL_IMAGE],
  },
};

const FACEBOOK_URL = "https://www.facebook.com/share/19bM1jPtwt/";

// Données structurées : le logement (LodgingBusiness) et le site (WebSite, pour le nom affiché
// dans Google). alternateName couvre les variantes tapées : Chalet Jaia, Chalet-Jaia, ChaletJaia…
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      "name": "Chalet Jaïa",
      "alternateName": BRAND_ALIASES,
      "url": `${SITE_URL}/`,
      "inLanguage": "fr-FR",
    },
    {
      // Pas de "VacationRental" : réservé aux partenaires de réservation de Google, il exige
      // coordonnées GPS exactes, identifiant d'annonce, 8 photos… (signalé invalide dans Search Console).
      "@type": "LodgingBusiness",
      "@id": `${SITE_URL}/#chalet`,
      "name": "Chalet Jaïa",
      "alternateName": BRAND_ALIASES,
      "description":
        "Chalet de vacances de 83 m² à Gérardmer, dans les Vosges, pour 6 personnes : 2 chambres et un coin montagne, poêle à pellets, à 8 minutes en voiture du lac et des pistes.",
      "url": `${SITE_URL}/`,
      "image": [`${SITE_URL}${SOCIAL_IMAGE}`],
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Gérardmer",
        "addressRegion": "Vosges",
        "postalCode": "88400",
        "addressCountry": "FR",
      },
      "containedInPlace": { "@type": "Place", "name": "Massif des Vosges" },
      "email": "chaletjaia@gmail.com",
      "sameAs": [FACEBOOK_URL],
      "priceRange": "À partir de 450 € le week-end",
      "numberOfRooms": 2,
      "occupancy": { "@type": "QuantitativeValue", "maxValue": 6 },
      "petsAllowed": false,
      "checkinTime": "16:00",
      "checkoutTime": "10:00",
      "amenityFeature": [
        { "@type": "LocationFeatureSpecification", "name": "WiFi", "value": true },
        { "@type": "LocationFeatureSpecification", "name": "Parking privé gratuit", "value": true },
        { "@type": "LocationFeatureSpecification", "name": "Borne de recharge électrique", "value": true },
        { "@type": "LocationFeatureSpecification", "name": "Poêle à pellets", "value": true },
        { "@type": "LocationFeatureSpecification", "name": "Climatisation", "value": true },
        { "@type": "LocationFeatureSpecification", "name": "Local à skis et vélos", "value": true },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body>
        <Navbar />
        <main className="min-h-screen pt-16">
          {children}
        </main>
        <Footer />
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
