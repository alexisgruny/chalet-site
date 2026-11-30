import type { Tone } from "@/lib/tone";

/**
 * Bloc « Réservez » de fin de page. `tone` = couleur de la section ; la carte intérieure prend
 * la couleur opposée. Le footer prend automatiquement la couleur opposée à ce bloc
 * (attribut data-footer-tone, cf. .site-footer dans globals.css).
 */
export default function CallToAction({
  hideContact = false,
  hideTarifs = false,
  tone = "green",
}: {
  hideContact?: boolean;
  hideTarifs?: boolean;
  tone?: Tone;
}) {
  const onBeige = tone === "beige";

  return (
    <section className={onBeige ? "section-beige" : "section-green"} data-footer-tone={onBeige ? "green" : "beige"}>
      <div className="container-section">
        <div
          className={`relative overflow-hidden rounded-3xl p-8 sm:p-10 lg:p-12 ring-1 ring-black/5 shadow-sm ${
            onBeige ? "bg-[#3a4b3c]" : "bg-[#EBE2D6]"
          }`}
        >
          <div
            className={`pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-2xl ${onBeige ? "bg-white/10" : "bg-[#3a4b3c]/10"}`}
          />
          <div
            className={`pointer-events-none absolute -left-24 -bottom-24 h-64 w-64 rounded-full blur-2xl ${onBeige ? "bg-white/10" : "bg-[#3a4b3c]/10"}`}
          />

          <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <h2
                className={`text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight ${onBeige ? "text-white" : "text-[#3a4b3c]"}`}
              >
                Et si le Chalet Jaïa devenait votre refuge à Gérardmer&nbsp;?
              </h2>
              <p
                className={`mt-3 text-base sm:text-lg leading-relaxed max-w-2xl ${onBeige ? "text-white/80" : "text-[#3a4b3c]/80"}`}
              >
                Un lieu calme, chaleureux et pensé pour se retrouver en famille ou entre amis. Écrivez-nous simplement,
                nous vous répondrons personnellement.
              </p>
            </div>

            <div className="lg:col-span-4">
              <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
                {!hideContact && (
                  <a href="/contact" className={onBeige ? "btn-secondary" : "btn-primary"}>
                    Demander une réservation
                  </a>
                )}

                {!hideTarifs && (
                  <a
                    href="/tarifs"
                    className={`inline-flex items-center justify-center rounded-full border px-6 py-3 font-medium transition ${
                      onBeige
                        ? "border-white/30 text-white hover:bg-white/10"
                        : "border-[#3a4b3c]/25 text-[#3a4b3c] hover:bg-[#3a4b3c]/10"
                    }`}
                  >
                    Voir les tarifs
                  </a>
                )}
              </div>

              <p className={`mt-3 text-xs ${onBeige ? "text-white/60" : "text-[#3a4b3c]/60"}`}>
                Échange direct avec les propriétaires • Réponse rapide
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
