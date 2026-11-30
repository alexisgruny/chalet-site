import { toneClasses, type Tone } from "@/lib/tone";
/** `tone` : couleur de fond selon la position dans la page (alternance beige / vert). */
export default function Activity({ tone = "green" }: { tone?: Tone }) {
  const t = toneClasses(tone);
return (

<section className={t.section}>
  <div className="container-section">
  <h2 className={t.title}>
    Activités autour du chalet
  </h2>

  <div className="grid gap-4 md:grid-cols-2">
    <div className="card">
      <h3 className="card-title">Hiver</h3>
      <ul className="card-list">
        <li>• Ski à Gérardmer + sentiers raquettes</li>
        <li>• Ski nordique</li>
        <li>• Station de ski </li>
      </ul>
    </div>

    <div className="card">
      <h3 className="card-title">Été</h3>
      <ul className="card-list">
        <li>• Lac de Gérardmer : baignade, pédalo, voile, canoë</li>
        <li>• Randonnées et VTT dans les Vosges</li>
        <li>• Lac de Longemer (Xonrupt)</li>
        <li>• Parapente, Bol d&apos;Air (La Bresse)</li>
      </ul>
    </div>
  </div>

  <div className="mt-4 card">
    <h3 className="card-title">Espace extérieur</h3>
    <p className="text-muted text-sm leading-relaxed">
      Profitez d&apos;un espace dédié aux loisirs, avec zone en gravillons parfaite pour une partie de boules, des jeux en famille.
      Les boules et jeux de quilles sont mis à votre disposition sur place afin de partager un bon moment en plein air.
    </p>
  </div>

  </div>
</section>
);
}
