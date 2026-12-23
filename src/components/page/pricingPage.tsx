import Image from "next/image";
import Link from "next/link";
import Availability from "@/components/section/availability";
import CallToAction from "@/components/section/callToAction";
import { getPricing } from "@/lib/content";
import { formatEuro } from "@/lib/pricing";
import type { Lang, Translations } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";
import { translatePricing } from "@/lib/translatePricing";

const TEXTS: Translations<{
  imageAlt: string;
  title: string;
  subtitle: string;
  seasons: string;
  seasonsIntro: (cleaningFee: string) => string;
  mostPopular: string;
  week: string;
  weekend: string;
  weekendMinimum: string;
  extraNight: string;
  book: string;
  disclaimer: string;
  includedTitle: string;
  includedIntro: string;
  included: string[];
  supplements: string;
  cleaningSupplement: (cleaningFee: string) => string;
  conditionsTitle: string;
  conditions: { title: string; body: string }[];
}> = {
  fr: {
    imageAlt: "Chalet Jaïa — Tarifs",
    title: "Tarifs & Réservation",
    subtitle: "Chalet Jaïa · Gérardmer · 6 personnes · 83 m²",
    seasons: "Prix selon la saison",
    seasonsIntro: (cleaningFee) =>
      `Linge et Wi-Fi inclus. Forfait ménage de fin de séjour obligatoire : ${cleaningFee}.`,
    mostPopular: "Le plus demandé",
    week: "Semaine",
    weekend: "Week-end",
    weekendMinimum: "(2 nuits min.)",
    extraNight: "/nuit suppl.",
    book: "Demander une réservation",
    disclaimer:
      "* Les tarifs sont donnés à titre indicatif et peuvent varier selon les périodes exactes. Contactez-nous pour un devis personnalisé.",
    includedTitle: "Tout est inclus",
    includedIntro: "Pas de mauvaises surprises : voici ce qui est compris dans chaque séjour.",
    included: [
      "Lits faits à votre arrivée",
      "Linge de maison fourni (serviettes, draps)",
      "Wi-Fi haut débit",
      "Parking privé gratuit",
      "Local vélo / ski sécurisé",
      "Arrivée autonome (code transmis avant votre arrivée) ou accueil personnalisé sur rendez-vous par notre service de conciergerie",
    ],
    supplements: "Suppléments",
    cleaningSupplement: (cleaningFee) => `Forfait ménage de fin de séjour obligatoire : ${cleaningFee}`,
    conditionsTitle: "Conditions de réservation",
    conditions: [
      {
        title: "Durée minimale",
        body: "2 nuits pour un week-end, 7 nuits en haute saison (juillet, août et vacances scolaires).",
      },
      {
        title: "Acompte",
        body: "30 % du montant total à la réservation. Le solde est dû 30 jours avant l'arrivée.",
      },
      {
        title: "Caution",
        body: "Une empreinte bancaire est effectuée par carte (via Stripe) : le montant est temporairement bloqué, mais non débité. Il est libéré une semaine après la fin du séjour.",
      },
      {
        title: "Animaux",
        body: "Les animaux de compagnie ne sont pas acceptés.",
      },
      {
        title: "Annulation",
        body: "Annulation gratuite jusqu'à 30 jours avant. Au-delà, l'acompte est conservé.",
      },
      {
        title: "Séjour écourté",
        body: "En cas de séjour écourté, le prix correspondant au coût de l’hébergement reste intégralement acquis au propriétaire",
      },
      {
        title: "Arrivée / Départ",
        body: "Arrivée dès 16 h, départ à 10 h.",
      },
      {
        title: "Accueil personnalisé",
        body: "Notre service de conciergerie vous accueille en personne pour vous remettre les clés et vous présenter les lieux. Prise de rendez-vous avec Morgan au 07 88 45 31 69.",
      },
      {
        title: "Taxe de séjour",
        body: "Taxe de séjour en sus, selon la réglementation en vigueur à Gérardmer, par personne et par nuit.",
      },
    ],
  },
  en: {
    imageAlt: "Chalet Jaïa — Rates",
    title: "Rates & Booking",
    subtitle: "Chalet Jaïa · Gérardmer · 6 guests · 83 m²",
    seasons: "Prices by season",
    seasonsIntro: (cleaningFee) => `Linen and Wi-Fi included. Mandatory end-of-stay cleaning fee: ${cleaningFee}.`,
    mostPopular: "Most popular",
    week: "Week",
    weekend: "Weekend",
    weekendMinimum: "(2 nights min.)",
    extraNight: "/extra night",
    book: "Request a booking",
    disclaimer:
      "* Rates are given for information only and may vary depending on the exact dates. Contact us for a personalised quote.",
    includedTitle: "Everything is included",
    includedIntro: "No unpleasant surprises: here is what comes with every stay.",
    included: [
      "Beds made up before you arrive",
      "Household linen provided (towels, sheets)",
      "High-speed Wi-Fi",
      "Free private parking",
      "Secure bike / ski storage room",
      "Self check-in (code sent before you arrive) or a personal welcome by our concierge service, by appointment",
    ],
    supplements: "Extras",
    cleaningSupplement: (cleaningFee) => `Mandatory end-of-stay cleaning fee: ${cleaningFee}`,
    conditionsTitle: "Booking conditions",
    conditions: [
      {
        title: "Minimum stay",
        body: "2 nights for a weekend, 7 nights in high season (July, August and French school holidays).",
      },
      {
        title: "Down payment",
        body: "30% of the total amount when you book. The balance is due 30 days before arrival.",
      },
      {
        title: "Security deposit",
        body: "A hold is placed on your bank card (via Stripe): the amount is temporarily blocked but not charged. It is released one week after the end of your stay.",
      },
      {
        title: "Pets",
        body: "Pets are not allowed.",
      },
      {
        title: "Cancellation",
        body: "Free cancellation up to 30 days before arrival. After that, the down payment is not refunded.",
      },
      {
        title: "Shortened stay",
        body: "If a stay is cut short, the price of the accommodation is retained in full by the owner.",
      },
      {
        title: "Check-in / Check-out",
        body: "Check-in from 4 pm, check-out by 10 am.",
      },
      {
        title: "Personal welcome",
        body: "Our concierge service can welcome you in person, hand over the keys and show you around. Book an appointment with Morgan on +33 7 88 45 31 69.",
      },
      {
        title: "Tourist tax",
        body: "Tourist tax is charged on top, per person and per night, according to the regulations in force in Gérardmer.",
      },
    ],
  },
};

export default async function PricingPage({ lang }: { lang: Lang }) {
  const texts = TEXTS[lang];
  const pricing = await getPricing();
  const { seasons, cleaningFee, supplements: otherSupplements } = lang === "en" ? translatePricing(pricing) : pricing;
  const cleaning = formatEuro(cleaningFee, lang);
  const supplements = [texts.cleaningSupplement(cleaning), ...otherSupplements];

  return (
    <>
      {/* ── Hero ── */}
      <section className="w-full relative">
        <div className="relative h-[40vh] min-h-[320px] w-full">
          <Image
            src="/images/chalet/salon/salon2.jpeg"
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
              <p className="text-white/85 mt-2 text-lg">
                {texts.subtitle}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Grille de prix ── */}
      <section className="section-beige">
        <div className="container-section">
          <h2 className="title-section-beige">{texts.seasons}</h2>
          <p className="text-muted mb-8 max-w-2xl">
            {texts.seasonsIntro(cleaning)}
          </p>

          <div className="grid gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3 max-w-5xl mx-auto">
            {seasons.map(({ label, period, week, weekend, extraNight, highlight }) => (
              <div
                key={label}
                className={`card flex flex-col gap-4 ${
                  highlight
                    ? "ring-2 ring-[#3a4b3c] shadow-lg"
                    : ""
                }`}
              >
                <span className={`self-start text-xs font-semibold px-3 py-1 rounded-full ${highlight ? "bg-[#3a4b3c] text-[#EBE2D6]" : "invisible"}`}>
                  {texts.mostPopular}
                </span>
                <div>
                  <h3 className="text-xl font-bold text-[#3a4b3c]">{label}</h3>
                  <p className="text-sm text-[#3a4b3c]/60 mt-1">{period}</p>
                </div>

                <div className="space-y-4 pt-4 border-t border-gray-100">
                  <div className="flex items-baseline justify-between">
                    <span className="text-muted text-sm">{texts.week}</span>
                    <span className="text-xl sm:text-2xl font-bold text-[#3a4b3c]">{formatEuro(week, lang)}</span>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-muted text-sm">{texts.weekend} <span className="text-xs">{texts.weekendMinimum}</span></span>
                    <div className="text-right">
                      <span className="text-lg font-semibold text-[#3a4b3c]">{formatEuro(weekend, lang)}</span>
                      <p className="text-xs text-muted">{formatEuro(extraNight, lang)}{texts.extraNight}</p>
                    </div>
                  </div>
                </div>

                <Link href={ROUTES.contact[lang]} className="btn-primary mt-auto min-h-12 text-center text-sm">
                  {texts.book}
                </Link>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs text-[#3a4b3c]/50">
            {texts.disclaimer}
          </p>
        </div>
      </section>

      {/* ── Disponibilités ── */}
      <Availability tone="green" lang={lang} />

      {/* ── Ce qui est inclus ── */}
      <section className="section-beige">
        <div className="container-section">
          <h2 className="title-section-beige">{texts.includedTitle}</h2>
          <p className="text-muted mb-8 max-w-2xl">
            {texts.includedIntro}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {texts.included.map((item) => (
              <div key={item} className="flex items-start gap-3">
                <span className="mt-0.5 flex-shrink-0 h-5 w-5 rounded-full bg-[#3a4b3c] flex items-center justify-center text-[#EBE2D6] text-xs font-bold">
                  ✓
                </span>
                <span className="text-[#3a4b3c] text-sm leading-snug">{item}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 border-t border-[#3a4b3c]/15 pt-6">
            <p className="text-[#3a4b3c]/60 text-xs font-semibold uppercase tracking-wider mb-3">{texts.supplements}</p>
            <div className="flex flex-col gap-2">
              {supplements.map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <span className="mt-0.5 flex-shrink-0 h-5 w-5 rounded-full bg-[#3a4b3c]/10 flex items-center justify-center text-[#3a4b3c]/70 text-xs">
                    +
                  </span>
                  <span className="text-[#3a4b3c]/75 text-sm leading-snug">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Conditions ── */}
      <section className="section-green">
        <div className="container-section">
          <h2 className="title-section-green">{texts.conditionsTitle}</h2>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {texts.conditions.map(({ title, body }) => (
              <div key={title} className="card">
                <h3 className="font-bold text-[#3a4b3c]">{title}</h3>
                <p className="text-body-sm mt-2">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <CallToAction hideTarifs tone="beige" lang={lang} />
    </>
  );
}
