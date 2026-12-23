import type { Lang, Translations } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";

const TEXTS: Translations<{
  tagline: string;
  contactForm: string;
  facebook: string;
  navigation: string;
  gallery: string;
  rates: string;
  contactUs: string;
  legal: string;
  privacy: string;
  ownerArea: string;
  madeBy: string;
}> = {
  fr: {
    tagline:
      "Chalet chaleureux à Gérardmer, idéal pour se retrouver en famille ou entre amis, au cœur des Vosges.",
    contactForm: "Formulaire de contact",
    facebook: "Suivez-nous sur Facebook",
    navigation: "Navigation",
    gallery: "Galerie",
    rates: "Tarifs",
    contactUs: "Nous contacter",
    legal: "Mentions légales",
    privacy: "Confidentialité",
    ownerArea: "Espace propriétaire",
    madeBy: "Site réalisé par",
  },
  en: {
    tagline:
      "A cosy chalet in Gérardmer, ideal for spending time together with family or friends, in the heart of the Vosges.",
    contactForm: "Contact form",
    facebook: "Follow us on Facebook",
    navigation: "Navigation",
    gallery: "Gallery",
    rates: "Rates",
    contactUs: "Contact us",
    legal: "Legal notice",
    privacy: "Privacy",
    ownerArea: "Owner area",
    madeBy: "Website by",
  },
};

/** Couleurs pilotées par .site-footer (globals.css) : beige par défaut, vert quand la page le demande. */
export default function Footer({ lang }: { lang: Lang }) {
  const texts = TEXTS[lang];
  return (
    <footer className="site-footer bg-(--footer-bg) text-(--footer-fg) pt-16 pb-4">
  <div className="container-section pt-12 pb-2">
    
    <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
      
      {/* Bloc Chalet */}
      <div>
        <h3 className="text-lg font-semibold tracking-tight">
          Chalet Jaïa
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-(--footer-fg)/70 max-w-sm">
          {texts.tagline}
        </p>
      </div>

      {/* Bloc Contact */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-(--footer-fg)/70">
          Contact
        </h3>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <a
              href={ROUTES.contact[lang]}
              className="hover:text-(--footer-fg) transition"
            >
              {texts.contactForm}
            </a>
          </li>
          <li>
            <a
              href="https://www.facebook.com/share/19bM1jPtwt/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:text-(--footer-fg) transition"
            >
              <span
                aria-hidden="true"
                className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1877F2] text-xs font-bold text-white"
              >
                f
              </span>
              {texts.facebook}
            </a>
          </li>
          <li className="text-(--footer-fg)/70">
            Gérardmer, Vosges
          </li>
        </ul>
      </div>

      {/* Bloc Liens */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-(--footer-fg)/70">
          {texts.navigation}
        </h3>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <a href={ROUTES.gallery[lang]} className="hover:text-(--footer-fg) transition">
              {texts.gallery}
            </a>
          </li>
          <li>
            <a href={ROUTES.pricing[lang]} className="hover:text-(--footer-fg) transition">
              {texts.rates}
            </a>
          </li>
          <li>
            <a href={ROUTES.contact[lang]} className="hover:text-(--footer-fg) transition">
              {texts.contactUs}
            </a>
          </li>
        </ul>
      </div>

    </div>

    {/* Séparateur */}
    <div className="mt-10 h-px w-full bg-(--footer-fg)/40" />

    {/* Bas footer */}
    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-(--footer-fg)/60">
      <p>© {new Date().getFullYear()} Chalet Jaïa</p>
      <div className="flex gap-4">
        <a href={ROUTES.legal[lang]} className="hover:text-(--footer-fg) transition">
          {texts.legal}
        </a>
        <a href={ROUTES.privacy[lang]} className="hover:text-(--footer-fg) transition">
          {texts.privacy}
        </a>
        <a href="/admin" rel="nofollow" className="hover:text-(--footer-fg) transition">
          {texts.ownerArea}
        </a>
      </div>
      <p>
        {texts.madeBy}{" "}
        <a
          href="https://alexisgrunyportfolio.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-(--footer-fg) transition"
        >
          Alexis Gruny
        </a>
      </p>
    </div>

  </div>
</footer>
  );
}