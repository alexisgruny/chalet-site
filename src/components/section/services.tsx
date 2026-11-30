import { toneClasses, type Tone } from "@/lib/tone";
const services = [
  {
    title: "Conciergerie à la carte",
    items: [
      "Arrivée autonome ou accueil personnalisé",
      "Livraison de vos courses et du petit-déjeuner",
      "Baby-sitting",
      "Réservation d'activités et organisation d'événements",
      "Massage à domicile",
      "Autres demandes particulières",
    ],
  },
  {
    title: "Linge & ménage",
    items: [
      "Lits faits à votre arrivée",
      "Serviettes et draps fournis",
      "Forfait ménage de fin de séjour obligatoire : 120 €",
      "Ménage pendant le séjour sur demande (en supplément)",
    ],
  },
  {
    title: "Équipements inclus",
    items: [
      "Wi-Fi haut débit",
      "Parking privé gratuit pour 2 véhicules, dont 1 place sous abri",
      "Local vélo / ski sécurisé",
    ],
  },
  {
    title: "En option",
    items: [
      "Borne de recharge électrique (supplément)",
    ],
  },
];

/** `tone` : couleur de fond selon la position dans la page (alternance beige / vert). */
export default function Services({ tone = "green" }: { tone?: Tone }) {
  const t = toneClasses(tone);
  return (
    <section className={`${t.section} relative overflow-hidden`}>
      {/* Blobs décoratifs pour renforcer l'effet verre */}
      <div className={`pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full blur-3xl ${t.green ? "bg-white/5" : "bg-[#3a4b3c]/5"}`} />
      <div className={`pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full blur-3xl ${t.green ? "bg-white/5" : "bg-[#3a4b3c]/5"}`} />

      <div className="container-section relative">
        <h2 className={t.title}>Services</h2>
        <p className={`${t.muted} mb-8 max-w-2xl`}>
          Tout est pensé pour que vous n&apos;ayez à vous occuper de rien dès votre arrivée.
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ title, items }) => (
            <div
              key={title}
              className={`rounded-2xl p-6 space-y-3 shadow-sm ${t.green ? "border border-white/20 bg-white/10 backdrop-blur-sm" : "border border-gray-200 bg-white"}`}
            >
              <h3 className={`font-bold ${t.panelTitle}`}>{title}</h3>
              <ul className="space-y-2">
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
