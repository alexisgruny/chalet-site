import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Lang, Translations } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";

const TEXTS: Translations<{ title: string; body: string; home: string; contact: string }> = {
  fr: {
    title: "Page introuvable",
    body: "Cette page n'existe pas ou a été déplacée. Revenez à l'accueil pour explorer le chalet.",
    home: "Retour à l'accueil",
    contact: "Nous contacter",
  },
  en: {
    title: "Page not found",
    body: "This page does not exist or has been moved. Go back to the home page to explore the chalet.",
    home: "Back to home",
    contact: "Contact us",
  },
};

export default function NotFoundPage({ lang }: { lang: Lang }) {
  const texts = TEXTS[lang];
  return (
    <section className="section-beige min-h-[70vh] flex items-center" data-footer-tone="green">
      <div className="container-section text-center">
        <p className="text-8xl font-bold text-[#3a4b3c]/10 select-none">404</p>

        <div className="mt-4 flex justify-center">
          <div className="h-14 w-14 rounded-2xl bg-[#3a4b3c]/10 flex items-center justify-center">
            <MapPin className="h-7 w-7 text-[#3a4b3c]" />
          </div>
        </div>

        <h1 className="mt-4 text-2xl md:text-3xl font-bold text-[#3a4b3c]">
          {texts.title}
        </h1>
        <p className="mt-3 text-muted max-w-md mx-auto">
          {texts.body}
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link href={ROUTES.home[lang]} className="btn-primary">
            {texts.home}
          </Link>
          <Link href={ROUTES.contact[lang]} className="btn-secondary border border-[#3a4b3c]/20">
            {texts.contact}
          </Link>
        </div>
      </div>
    </section>
  );
}
