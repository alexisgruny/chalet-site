"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import type { Lang, Translations } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";

const TEXTS: Translations<{ title: string; body: string; retry: string; home: string }> = {
  fr: {
    title: "Une erreur est survenue",
    body: "Quelque chose s'est mal passé. Réessayez ou revenez à l'accueil.",
    retry: "Réessayer",
    home: "Retour à l'accueil",
  },
  en: {
    title: "Something went wrong",
    body: "An unexpected error occurred. Please try again or go back to the home page.",
    retry: "Try again",
    home: "Back to home",
  },
};

export default function ErrorPage({
  lang,
  error,
  reset,
}: {
  lang: Lang;
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const texts = TEXTS[lang];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="section-beige min-h-[70vh] flex items-center">
      <div className="container-section text-center">
        <div className="flex justify-center">
          <div className="h-14 w-14 rounded-2xl bg-red-100 flex items-center justify-center">
            <AlertTriangle className="h-7 w-7 text-red-500" />
          </div>
        </div>

        <h1 className="mt-4 text-2xl md:text-3xl font-bold text-[#3a4b3c]">
          {texts.title}
        </h1>
        <p className="mt-3 text-muted max-w-md mx-auto">
          {texts.body}
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={reset} className="btn-primary">
            {texts.retry}
          </button>
          <Link href={ROUTES.home[lang]} className="btn-secondary border border-[#3a4b3c]/20">
            {texts.home}
          </Link>
        </div>
      </div>
    </section>
  );
}
