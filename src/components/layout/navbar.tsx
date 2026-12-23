"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Globe } from "lucide-react";
import { otherLang, type Lang, type Translations } from "@/lib/i18n";
import { ROUTES, navLinks, translatePath } from "@/lib/routes";

const TEXTS: Translations<{
  openMenu: string;
  closeMenu: string;
  mainNav: string;
  mobileNav: string;
  book: string;
}> = {
  fr: {
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    mainNav: "Navigation principale",
    mobileNav: "Navigation mobile",
    book: "Demander une réservation",
  },
  en: {
    openMenu: "Open menu",
    closeMenu: "Close menu",
    mainNav: "Main navigation",
    mobileNav: "Mobile navigation",
    book: "Request a booking",
  },
};

/** Écrit dans la langue proposée, pour être compris de ceux qui la cherchent. */
const SWITCH_LABELS: Translations<string> = {
  fr: "Voir cette page en français",
  en: "View this page in English",
};

/** Lien vers la même page dans l'autre langue. */
function LanguageSwitch({ lang, className = "" }: { lang: Lang; className?: string }) {
  const pathname = usePathname();
  const target = otherLang(lang);

  return (
    <Link
      href={translatePath(pathname, target)}
      hrefLang={target}
      lang={target}
      aria-label={SWITCH_LABELS[target]}
      title={SWITCH_LABELS[target]}
      className={`inline-flex items-center gap-1.5 rounded-full border border-[#3a4b3c]/25 px-3 py-1.5 text-sm font-semibold text-[#3a4b3c] transition hover:bg-[#3a4b3c]/10 ${className}`}
    >
      <Globe className="h-4 w-4" aria-hidden="true" />
      {target.toUpperCase()}
    </Link>
  );
}

export default function Navbar({ lang }: { lang: Lang }) {
  const texts = TEXTS[lang];
  const links = navLinks[lang];
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [open, setOpen] = useState(false);
  const lastScroll = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.scrollY;

      setVisible(currentScroll <= lastScroll.current || currentScroll <= 80 || open);
      lastScroll.current = currentScroll;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (e.clientY < 60) setVisible(true);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <header
      className={`
        fixed top-0 left-0 w-full z-50
        bg-[#EBE2D6] border-b border-black/10 transition-transform duration-300 shadow-md
        ${visible ? "translate-y-0" : "-translate-y-full"}
      `}
    >
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          href={ROUTES.home[lang]}
          onClick={() => setOpen(false)}
          className="flex items-center gap-2 font-bold text-xl text-[#3a4b3c]"
        >
          <Image
            src="/images/logo/logo-chalet-jaia-transparent.png"
            alt=""
            width={48}
            height={41}
            priority
          />
          Chalet Jaïa
        </Link>
        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitch lang={lang} />
          <button
            className="text-[#3a4b3c] p-2 -mr-2"
            onClick={() => setOpen(!open)}
            aria-label={open ? texts.closeMenu : texts.openMenu}
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            <span className="text-2xl leading-none" aria-hidden="true">{open ? "✕" : "☰"}</span>
          </button>
        </div>
        <nav aria-label={texts.mainNav} className="hidden lg:flex items-center gap-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className="text-[#3a4b3c]/70 hover:text-[#3a4b3c] transition"
            >
              {link.label}
            </Link>
          ))}

          <Link href={ROUTES.contact[lang]} className="btn-primary px-4 py-2 !rounded">
            {texts.book}
          </Link>
          <LanguageSwitch lang={lang} />
        </nav>

        {/* Backdrop mobile */}
        {open && (
          <div
            className="lg:hidden fixed inset-0 top-16 bg-black/20 z-40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Menu mobile */}
        <div
          id="mobile-navigation"
          className={`lg:hidden absolute top-full left-0 bg-[#3a4b3c] w-full border-t border-white/10 shadow-lg z-50 ${open ? "" : "hidden"}`}
        >
          <nav aria-label={texts.mobileNav} className="flex flex-col p-5 gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={pathname === link.href ? "page" : undefined}
                className="text-white text-lg font-medium py-3 border-b border-white/10 last:border-0"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4">
              <Link
                href={ROUTES.contact[lang]}
                onClick={() => setOpen(false)}
                className="btn-secondary flex items-center justify-center w-full"
              >
                {texts.book}
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}