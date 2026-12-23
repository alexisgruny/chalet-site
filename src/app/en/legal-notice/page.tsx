import type { Metadata } from "next";
import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

// Traduction de /mentions-legales : reporter ici toute modification de la version française.
export const metadata: Metadata = createPageMetadata({
  title: "Legal notice",
  description: "Legal notice and publisher information for the website of Chalet Jaïa in Gérardmer.",
  route: "legal",
  lang: "en",
});

export default function LegalNoticePage() {
  return (
    <>
      <section className="section-green pt-20">
        <div className="container-section">
          <h1 className="text-3xl md:text-5xl font-bold text-white">Legal notice</h1>
        </div>
      </section>

      <section className="bg-white text-[#3a4b3c] py-16">
        <div className="container-section space-y-6">

          <p className="text-sm text-muted">
            This is a translation provided for convenience. Only the{" "}
            <Link href={ROUTES.legal.fr} hrefLang="fr" className="underline hover:text-[#3a4b3c]">
              French version
            </Link>{" "}
            is legally binding.
          </p>

          <div className="card">
            <h2 className="font-semibold text-[#3a4b3c] text-lg mb-3">Website publisher</h2>
            <div className="space-y-1 text-sm text-muted">
              <p><strong>Publication manager:</strong> [Isabelle Gruny]</p>
              <p><strong>Email:</strong>{" "}
                <a href="mailto:chaletjaia@gmail.com" className="underline hover:text-[#3a4b3c]">
                  chaletjaia@gmail.com
                </a>
              </p>
              <p><strong>Location:</strong> Gérardmer, 88400 Vosges, France</p>
            </div>
          </div>

          <div className="card">
            <h2 className="font-semibold text-[#3a4b3c] text-lg mb-3">Activity</h2>
            <div className="space-y-1 text-sm text-muted">
              <p>This furnished holiday rental is declared in accordance with current French law.</p>
              <p>Accommodation registration number: 88196 26 0134 G8.</p>
              <p>Operated under the French LMNP status (non-professional furnished rental) - SIRET number: 108 775 602</p>
            </div>
          </div>

          <div className="card">
            <h2 className="font-semibold text-[#3a4b3c] text-lg mb-3">Hosting provider</h2>
            <div className="space-y-1 text-sm text-muted">
              <p><strong>Vercel Inc.</strong></p>
              <p>340 Pine Street Suite 701, San Francisco, CA 94104, USA</p>
              <p>
                Website:{" "}
                <a
                  href="https://vercel.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-[#3a4b3c]"
                >
                  vercel.com
                </a>
              </p>
            </div>
          </div>

          <div className="card">
            <h2 className="font-semibold text-[#3a4b3c] text-lg mb-3">Intellectual property</h2>
            <p className="text-sm text-muted">
              All content on this website (text, photographs, design) is protected by copyright. Any reproduction,
              even partial, is prohibited without prior written permission.
            </p>
          </div>

          <div className="card">
            <h2 className="font-semibold text-[#3a4b3c] text-lg mb-3">Liability</h2>
            <p className="text-sm text-muted">
              Chalet Jaïa strives to keep the information published on this website accurate and up to date.
              However, it cannot be held liable for errors or omissions, or for the consequences of any misuse
              of this information.
            </p>
          </div>

        </div>
      </section>
    </>
  );
}
