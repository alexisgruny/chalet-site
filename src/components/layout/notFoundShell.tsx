"use client";

import { useSyncExternalStore } from "react";
import Footer from "@/components/layout/footer";
import Navbar from "@/components/layout/navbar";
import NotFoundPage from "@/components/page/notFoundPage";
import type { Lang } from "@/lib/i18n";

const subscribe = () => () => {};
const readLang = (): Lang => (/^\/en(\/|$)/.test(window.location.pathname) ? "en" : "fr");

/**
 * La page 404 est générée une seule fois, sans connaître l'adresse demandée :
 * la langue est donc lue dans le navigateur (français en attendant).
 */
export default function NotFoundShell() {
  const lang = useSyncExternalStore<Lang>(subscribe, readLang, () => "fr");

  return (
    <div lang={lang}>
      <Navbar lang={lang} />
      <main className="min-h-screen pt-16">
        <NotFoundPage lang={lang} />
      </main>
      <Footer lang={lang} />
    </div>
  );
}
