import Image from "next/image";
import Link from "next/link";
import { Car, Train, Plane, MapPin, Clock, CircleParking, KeyRound, type LucideIcon } from "lucide-react";
import CallToAction from "@/components/section/callToAction";
import type { Lang, Translations } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";

const TEXTS: Translations<{
  imageAlt: string;
  title: string;
  region: string;
  whereTitle: string;
  addressLabel: string;
  addressNote: string;
  mapsUrl: string;
  openMaps: string;
  mapEmbedUrl: string;
  mapTitle: string;
  distancesTitle: string;
  distances: { place: string; distance?: string; duration: string }[];
  directionsTitle: string;
  directions: { icon: LucideIcon; title: string; content: string[] }[];
  arrivalTitle: string;
  checkInTitle: string;
  checkInBody: string;
  phone: string;
  hoursTitle: string;
  hours: { before: string; arrival: string; between: string; departure: string; after: string };
  parkingTitle: string;
  parkingBody: string;
  contactOwners: string;
}> = {
  fr: {
    imageAlt: "Accès au Chalet Jaïa",
    title: "Accès & Localisation",
    region: "Gérardmer, Vosges (88)",
    whereTitle: "Où nous trouver",
    addressLabel: "Adresse",
    addressNote: "L'adresse exacte et les coordonnées GPS vous seront communiquées 24 h avant votre arrivée.",
    mapsUrl: "https://www.google.fr/maps/place/G%C3%A9rardmer",
    openMaps: "Ouvrir dans Google Maps",
    mapEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d84989.12345678901!2d6.7!3d48.07!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x479233e5b4d0af0d%3A0x40a90b3900b2e70d!2sG%C3%A9rardmer!5e0!3m2!1sfr!2sfr!4v1700000000000!5m2!1sfr!2sfr",
    mapTitle: "Carte Gérardmer",
    distancesTitle: "Distances et temps de trajet depuis le chalet",
    distances: [
      { place: "Lac de Gérardmer", duration: "8 min" },
      { place: "Centre-ville de Gérardmer", distance: "7,8 km", duration: "12 min" },
      { place: "Station ski Gérardmer", distance: "9,8 km", duration: "15 min" },
      { place: "Station ski La Bresse", distance: "22 km", duration: "28 min" },
      { place: "Gare de Remiremont", distance: "20 km", duration: "25 min" },
      { place: "Épinal", distance: "44 km", duration: "50 min" },
      { place: "Colmar", distance: "55 km", duration: "1 h" },
      { place: "Strasbourg", distance: "100 km", duration: "1 h 20" },
    ],
    directionsTitle: "Comment venir",
    directions: [
      {
        icon: Car,
        title: "En voiture",
        content: [
          "Depuis Nancy ou Épinal : A33 puis D415 via Remiremont.",
          "Depuis Colmar (Alsace) : col de la Schlucht (D417), route panoramique.",
          "Parking privé inclus sur place, suffisant pour 2 véhicules.",
        ],
      },
      {
        icon: Train,
        title: "En train",
        content: [
          "Gare la plus proche : Remiremont (20 km), desservie depuis Paris-Est (TGV + TER).",
          "Depuis Remiremont, taxi ou navette jusqu'au chalet (~25 min).",
          "Gare d'Épinal également accessible (44 km), avec location de voitures sur place.",
        ],
      },
      {
        icon: Plane,
        title: "En avion",
        content: [
          "Aéroport de Strasbourg-Entzheim (100 km) — liaisons nationales et européennes.",
          "Aéroport de Basel-Mulhouse (120 km) — liaisons low-cost.",
          "Location de voiture recommandée depuis l'aéroport.",
        ],
      },
    ],
    arrivalTitle: "Arrivée au chalet",
    checkInTitle: "Arrivée autonome ou accueil personnalisé",
    checkInBody:
      "Le chalet est équipé d'une boîte à clés sécurisée. Le code vous sera transmis avant votre arrivée. Notre service de conciergerie peut aussi vous accueillir en personne sur rendez-vous :",
    phone: "07 88 45 31 69",
    hoursTitle: "Horaires",
    hours: {
      before: "Arrivée dès",
      arrival: "16 h",
      between: "· Départ à",
      departure: "10 h",
      after: ". Des horaires flexibles peuvent être arrangés selon disponibilité.",
    },
    parkingTitle: "Parking",
    parkingBody:
      "Parking privé gratuit sur place pour 2 véhicules. Local sécurisé disponible pour vélos et équipements de ski.",
    contactOwners: "Contacter les propriétaires",
  },
  en: {
    imageAlt: "Getting to Chalet Jaïa",
    title: "Location & Directions",
    region: "Gérardmer, Vosges, France",
    whereTitle: "Where to find us",
    addressLabel: "Address",
    addressNote: "The exact address and GPS coordinates will be sent to you 24 hours before you arrive.",
    mapsUrl: "https://www.google.com/maps/place/G%C3%A9rardmer?hl=en",
    openMaps: "Open in Google Maps",
    mapEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d84989.12345678901!2d6.7!3d48.07!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x479233e5b4d0af0d%3A0x40a90b3900b2e70d!2sG%C3%A9rardmer!5e0!3m2!1sen!2sfr!4v1700000000000!5m2!1sen!2sfr",
    mapTitle: "Map of Gérardmer",
    distancesTitle: "Distances and travel times from the chalet",
    distances: [
      { place: "Lake Gérardmer", duration: "8 min" },
      { place: "Gérardmer town centre", distance: "7.8 km", duration: "12 min" },
      { place: "Gérardmer ski resort", distance: "9.8 km", duration: "15 min" },
      { place: "La Bresse ski resort", distance: "22 km", duration: "28 min" },
      { place: "Remiremont train station", distance: "20 km", duration: "25 min" },
      { place: "Épinal", distance: "44 km", duration: "50 min" },
      { place: "Colmar", distance: "55 km", duration: "1 h" },
      { place: "Strasbourg", distance: "100 km", duration: "1 h 20 min" },
    ],
    directionsTitle: "How to get here",
    directions: [
      {
        icon: Car,
        title: "By car",
        content: [
          "From Nancy or Épinal: A33 then D415 via Remiremont.",
          "From Colmar (Alsace): Col de la Schlucht mountain pass (D417), a scenic route.",
          "Private parking included on site, with room for 2 vehicles.",
        ],
      },
      {
        icon: Train,
        title: "By train",
        content: [
          "Nearest station: Remiremont (20 km), served from Paris-Est (TGV + TER regional train).",
          "From Remiremont, taxi or shuttle to the chalet (~25 min).",
          "Épinal station is another option (44 km), with car hire available there.",
        ],
      },
      {
        icon: Plane,
        title: "By plane",
        content: [
          "Strasbourg-Entzheim airport (100 km) — domestic and European flights.",
          "Basel-Mulhouse airport (120 km) — low-cost flights.",
          "We recommend hiring a car at the airport.",
        ],
      },
    ],
    arrivalTitle: "Arriving at the chalet",
    checkInTitle: "Self check-in or personal welcome",
    checkInBody:
      "The chalet has a secure key box. We will send you the code before you arrive. Our concierge service can also welcome you in person, by appointment:",
    phone: "+33 7 88 45 31 69",
    hoursTitle: "Check-in and check-out",
    hours: {
      before: "Check-in from",
      arrival: "4 pm",
      between: "· Check-out by",
      departure: "10 am",
      after: ". Flexible times can be arranged, subject to availability.",
    },
    parkingTitle: "Parking",
    parkingBody: "Free private parking on site for 2 vehicles. Secure storage room for bikes and ski equipment.",
    contactOwners: "Contact the owners",
  },
};

export default function LocationPage({ lang }: { lang: Lang }) {
  const texts = TEXTS[lang];

  return (
    <>
      {/* ── Hero ── */}
      <section className="w-full relative">
        <div className="relative h-[40vh] min-h-[320px] w-full">
          <Image
            src="/images/chalet/exterieur/exterieur1.jpg"
            alt={texts.imageAlt}
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-black/50" />
          <div className="absolute inset-0 flex items-end">
            <div className="container-section pb-10">
              <h1 className="text-3xl md:text-5xl font-bold text-white">
                {texts.title}
              </h1>
              <p className="text-white/85 mt-2 text-lg flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {texts.region}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Adresse + Carte ── */}
      <section className="section-beige">
        <div className="container-section">
          <h2 className="title-section-beige">{texts.whereTitle}</h2>

          <div className="grid gap-6 md:grid-cols-2 items-start">
            {/* Adresse */}
            <div className="card space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#3a4b3c]/50 mb-1">{texts.addressLabel}</p>
                <p className="font-semibold text-[#3a4b3c] text-lg leading-snug">
                  Chalet Jaïa<br />
                  Gérardmer, 88400<br />
                  Vosges, France
                </p>
              </div>

              <div className="h-px bg-gray-100" />

              <div className="space-y-2 text-muted text-sm">
                <p>{texts.addressNote}</p>
              </div>

              <a
                href={texts.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-sm text-center"
              >
                {texts.openMaps}
              </a>
            </div>

            {/* Carte intégrée */}
            <div className="overflow-hidden rounded-2xl shadow-sm h-[280px] md:h-full min-h-[280px]">
              <iframe
                src={texts.mapEmbedUrl}
                width="100%"
                height="100%"
                className="border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={texts.mapTitle}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Distances ── */}
      <section className="section-green">
        <div className="container-section">
          <h2 className="title-section-green">{texts.distancesTitle}</h2>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {texts.distances.map(({ place, distance, duration }) => (
              <div
                key={place}
                className="bg-white/10 rounded-2xl p-4 flex flex-col gap-1"
              >
                <p className="font-semibold text-white text-sm">{place}</p>
                <div className="flex items-center gap-3 text-white/70 text-sm mt-1">
                  {distance && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {distance}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Car className="h-3 w-3" />
                    <Clock className="h-3 w-3" />
                    {duration}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Itinéraires ── */}
      <section className="section-beige">
        <div className="container-section">
          <h2 className="title-section-beige">{texts.directionsTitle}</h2>

          <div className="grid gap-6 md:grid-cols-3">
            {texts.directions.map(({ icon: Icon, title, content }) => (
              <div key={title} className="card space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-[#3a4b3c]/10 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-[#3a4b3c]" />
                  </div>
                  <h3 className="font-bold text-[#3a4b3c] text-lg">{title}</h3>
                </div>
                <ul className="space-y-2">
                  {content.map((line) => (
                    <li key={line} className="text-body-sm flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#3a4b3c]/30 flex-shrink-0" />
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Arrivée ── */}
      <section className="section-green">
        <div className="container-section">
          <h2 className="title-section-green">{texts.arrivalTitle}</h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="card-dark space-y-2">
              <div className="flex items-center gap-3 mb-3">
                <KeyRound className="h-5 w-5 text-[#EBE2D6]" />
                <h3 className="font-bold text-white">{texts.checkInTitle}</h3>
              </div>
              <p className="text-white/70 text-sm leading-relaxed">
                {texts.checkInBody}{" "}
                <a
                  href="tel:+33788453169"
                  className="text-white underline underline-offset-2"
                >
                  {texts.phone}
                </a>
                .
              </p>
            </div>

            <div className="card-dark space-y-2">
              <div className="flex items-center gap-3 mb-3">
                <Clock className="h-5 w-5 text-[#EBE2D6]" />
                <h3 className="font-bold text-white">{texts.hoursTitle}</h3>
              </div>
              <p className="text-white/70 text-sm leading-relaxed">
                {texts.hours.before} <strong className="text-white">{texts.hours.arrival}</strong> {texts.hours.between}{" "}
                <strong className="text-white">{texts.hours.departure}</strong>
                {texts.hours.after}
              </p>
            </div>

            <div className="card-dark space-y-2">
              <div className="flex items-center gap-3 mb-3">
                <CircleParking className="h-5 w-5 text-[#EBE2D6]" />
                <h3 className="font-bold text-white">{texts.parkingTitle}</h3>
              </div>
              <p className="text-white/70 text-sm leading-relaxed">
                {texts.parkingBody}
              </p>
            </div>
          </div>

          <div className="mt-8 text-center">
            <Link href={ROUTES.contact[lang]} className="btn-secondary">
              {texts.contactOwners}
            </Link>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <CallToAction tone="beige" lang={lang} />
    </>
  );
}
