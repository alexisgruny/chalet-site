import "@/styles/globals.css";
import type { Metadata } from "next";
import NotFoundShell from "@/components/layout/notFoundShell";

export const metadata: Metadata = {
  title: "Page introuvable / Page not found — Chalet Jaïa",
};

/** Page 404 de toutes les adresses inconnues : elle ne passe par aucun layout, d'où le document complet. */
export default function GlobalNotFound() {
  return (
    <html lang="fr">
      <body>
        <NotFoundShell />
      </body>
    </html>
  );
}
