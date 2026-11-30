"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Euro, Home, Images, LogOut } from "lucide-react";
import { logoutAction } from "../actions";

const TABS = [
  { href: "/admin", label: "Accueil", icon: Home },
  { href: "/admin/calendrier", label: "Calendrier", icon: CalendarDays },
  { href: "/admin/tarifs", label: "Tarifs", icon: Euro },
  { href: "/admin/photos", label: "Photos", icon: Images },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-16 z-30 border-b border-[#3a4b3c]/10 bg-white/90 backdrop-blur" aria-label="Administration">
      <div className="container-section flex items-center gap-1 overflow-x-auto py-2">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                active ? "bg-[#3a4b3c] text-[#EBE2D6]" : "text-[#3a4b3c] hover:bg-[#3a4b3c]/10"
              }`}
            >
              <Icon size={16} /> {label}
            </Link>
          );
        })}
        <form action={logoutAction} className="ml-auto shrink-0">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-[#3a4b3c]/70 transition hover:bg-[#3a4b3c]/10 hover:text-[#3a4b3c]"
          >
            <LogOut size={16} /> <span className="hidden sm:inline">Déconnexion</span>
          </button>
        </form>
      </div>
    </nav>
  );
}
