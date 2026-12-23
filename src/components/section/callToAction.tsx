import type { Lang, Translations } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";
import type { Tone } from "@/lib/tone";

const TEXTS: Translations<{ title: string; body: string; contact: string; rates: string; note: string }> = {
  fr: {
    title: "Et si le Chalet Jaïa devenait votre refuge à Gérardmer\u00a0?",
    body: "Un lieu calme, chaleureux et pensé pour se retrouver en famille ou entre amis. Écrivez-nous simplement, nous vous répondrons personnellement.",
    contact: "Demander une réservation",
    rates: "Voir les tarifs",
    note: "Échange direct avec les propriétaires • Réponse rapide",
  },
  en: {
    title: "What if Chalet Jaïa became your hideaway in Gérardmer?",
    body: "A quiet, cosy place designed for spending time together with family or friends. Just drop us a line and we will reply to you personally.",
    contact: "Request a booking",
    rates: "See the rates",
    note: "Direct contact with the owners • Quick reply",
  },
};

/**
 * Bloc « Réservez » de fin de page. `tone` = couleur de la section ; la carte intérieure prend
 * la couleur opposée. Le footer prend automatiquement la couleur opposée à ce bloc
 * (attribut data-footer-tone, cf. .site-footer dans globals.css).
 */
export default function CallToAction({
  hideContact = false,
  hideTarifs = false,
  tone = "green",
  lang,
}: {
  hideContact?: boolean;
  hideTarifs?: boolean;
  tone?: Tone;
  lang: Lang;
}) {
  const onBeige = tone === "beige";
  const texts = TEXTS[lang];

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
                {texts.title}
              </h2>
              <p
                className={`mt-3 text-base sm:text-lg leading-relaxed max-w-2xl ${onBeige ? "text-white/80" : "text-[#3a4b3c]/80"}`}
              >
                {texts.body}
              </p>
            </div>

            <div className="lg:col-span-4">
              <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
                {!hideContact && (
                  <a href={ROUTES.contact[lang]} className={onBeige ? "btn-secondary" : "btn-primary"}>
                    {texts.contact}
                  </a>
                )}

                {!hideTarifs && (
                  <a
                    href={ROUTES.pricing[lang]}
                    className={`inline-flex items-center justify-center rounded-full border px-6 py-3 font-medium transition ${
                      onBeige
                        ? "border-white/30 text-white hover:bg-white/10"
                        : "border-[#3a4b3c]/25 text-[#3a4b3c] hover:bg-[#3a4b3c]/10"
                    }`}
                  >
                    {texts.rates}
                  </a>
                )}
              </div>

              <p className={`mt-3 text-xs ${onBeige ? "text-white/60" : "text-[#3a4b3c]/60"}`}>
                {texts.note}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
