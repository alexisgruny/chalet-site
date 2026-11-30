/** Couleurs pilotées par .site-footer (globals.css) : beige par défaut, vert quand la page le demande. */
export default function Footer() {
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
          Chalet chaleureux à Gérardmer, idéal pour se retrouver en famille ou entre amis, au cœur des Vosges.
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
              href="/contact"
              className="hover:text-(--footer-fg) transition"
            >
              Formulaire de contact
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
              Suivez-nous sur Facebook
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
          Navigation
        </h3>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <a href="/galerie" className="hover:text-(--footer-fg) transition">
              Galerie
            </a>
          </li>
          <li>
            <a href="/tarifs" className="hover:text-(--footer-fg) transition">
              Tarifs
            </a>
          </li>
          <li>
            <a href="/contact" className="hover:text-(--footer-fg) transition">
              Nous contacter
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
        <a href="/mentions-legales" className="hover:text-(--footer-fg) transition">
          Mentions légales
        </a>
        <a href="/politique-confidentialite" className="hover:text-(--footer-fg) transition">
          Confidentialité
        </a>
        <a href="/admin" rel="nofollow" className="hover:text-(--footer-fg) transition">
          Espace propriétaire
        </a>
      </div>
      <p>
        Site réalisé par{" "}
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