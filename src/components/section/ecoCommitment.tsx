const commitments = [
  "Le tri sélectif des déchets et le compostage.",
  "Des produits d'entretien naturels (vinaigre blanc, savon noir...).",
  "Des éponges, chiffons et brosses réutilisables.",
  "Un éclairage LED basse consommation.",
  "Un électroménager choisi, dans la mesure du possible, pour sa faible consommation d'énergie.",
  "Un poêle à granulés, un ballon thermodynamique et une climatisation réversible performante.",
  "Un local vélo pour encourager les mobilités douces.",
  "Une borne de recharge pour véhicules électriques.",
];

/** `tone` : couleur de fond, pour garder l'alternance vert / beige selon la page. */
export default function EcoCommitment({ tone = "beige" }: { tone?: "beige" | "green" }) {
  const green = tone === "green";
  const muted = green ? "text-white/70" : "text-muted";
  return (
    <section className={green ? "section-green" : "section-beige"}>
      <div className="container-section">
        <h2 className={green ? "title-section-green" : "title-section-beige"}>🌿 Notre démarche écoresponsable</h2>
        <p className={`${muted} max-w-3xl`}>
          Au Chalet Jaïa, nous avons à cœur de réduire notre impact environnemental tout
          en vous offrant un séjour confortable.
        </p>

        <p className={`font-semibold mt-6 mb-3 ${green ? "text-white" : "text-[#3a4b3c]"}`}>
          Pour cela, nous privilégions :
        </p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {commitments.map((commitment) => (
            <li key={commitment} className={`flex items-start gap-3 ${green ? "card-dark" : "card"}`}>
              <span
                aria-hidden="true"
                className={`mt-1 h-2 w-2 flex-shrink-0 rounded-full ${green ? "bg-[#EBE2D6]" : "bg-[#3a4b3c]"}`}
              />
              <span className={green ? "text-sm leading-relaxed text-white/85" : "text-body-sm"}>{commitment}</span>
            </li>
          ))}
        </ul>

        <p className={`${muted} mt-6 max-w-3xl`}>
          Chaque geste compte. Nous remercions nos voyageurs de participer à cette
          démarche afin de préserver ensemble la beauté de notre environnement naturel.
        </p>
      </div>
    </section>
  );
}
