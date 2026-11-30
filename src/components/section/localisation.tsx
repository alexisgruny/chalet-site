import { toneClasses, type Tone } from "@/lib/tone";
import Link from "next/link";

/** `tone` : couleur de fond selon la position dans la page (alternance beige / vert). */
export default function Localisation({ tone = "beige" }: { tone?: Tone }) {
  const t = toneClasses(tone);
    return (
        <section className={t.section}>
            <div className="container-section">
                <h2 className={t.title}>
                    Localisation et accès
                </h2>

                <div className="grid gap-4 md:grid-cols-2">
                    <div className="card">
                        <h3 className="font-bold text-lg text-[#3a4b3c]">Distances</h3>
                        <ul className="mt-4 space-y-2 text-[#3a4b3c]/70">
                            <li>• Lac de Gérardmer : 8 min en voiture</li>
                            <li>• Centre-ville : 7,8 km</li>
                            <li>• Station de ski Gérardmer : 9,8 km</li>
                            <li>• Station de ski La Bresse : 22 km</li>
                            <li>• Gare de Remiremont : 20 km</li>
                        </ul>

                        <Link
                            href="/localisation"
                            className="mt-6 inline-flex font-semibold text-[#3a4b3c] underline underline-offset-4 hover:opacity-80"
                        >
                            Voir les informations d’accès
                        </Link>
                    </div>

                    <div className="card">
                        <h3 className="font-bold text-lg text-[#3a4b3c]">Un cadre paisible</h3>
                        <p className="text-[#3a4b3c]/70 mt-3 leading-relaxed">
                            Le Chalet Jaïa se situe dans un environnement calme, idéal pour se reposer,
                            tout en restant proche des lacs, des randonnées et des stations de ski.
                        </p>
                        <p className="text-[#3a4b3c]/70 mt-3 leading-relaxed">
                            Parfait pour un week-end à Gérardmer ou des vacances dans les Vosges, en toute saison.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}