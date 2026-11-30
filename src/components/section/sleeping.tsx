import { toneClasses, type Tone } from "@/lib/tone";
const rooms = [
  {
    name: "Chambre rez-de-chaussée",
    items: [
      "Lit double 160×200",
      "Placard avec penderie et étagères",
      "Table de chevet",
      "Télévision",
    ],
  },
  {
    name: "Chambre étage",
    items: [
      "Lit double 160×200",
      "Table de chevet",
      "Dressing partagé avec le coin montagne",
    ],
  },
  {
    name: "Coin montagne",
    items: [
      "2 lits 80×190",
      "Coin détente et jeux",
      "Petit bureau",
      "Télévision",
    ],
  },
];

/** `tone` : couleur de fond selon la position dans la page (alternance beige / vert). */
export default function Sleeping({ tone = "green" }: { tone?: Tone }) {
  const t = toneClasses(tone);
  return (
    <section className={t.section}>
      <div className="container-section">
        <h2 className={t.title}>Couchages</h2>
        <p className={`${t.muted} mb-8 max-w-2xl`}>
          Le chalet accueille jusqu&apos;à 6 personnes réparties sur 3 espaces nuit distincts.
          Lits faits et linge fourni à l&apos;arrivée.
        </p>

        <div className="grid gap-4 md:grid-cols-3">
          {rooms.map(({ name, items }) => (
            <div key={name} className={`${t.panel} space-y-3`}>
              <h3 className={`font-bold ${t.panelTitle}`}>{name}</h3>
              <ul className="space-y-1">
                {items.map((item) => (
                  <li key={item} className={`flex gap-2 text-sm ${t.panelText}`}>
                    <span className={`mt-1.5 h-1.5 w-1.5 rounded-full flex-shrink-0 ${t.dot}`} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
