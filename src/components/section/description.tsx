import Image from "next/image";
import type { Lang, Translations } from "@/lib/i18n";

const TEXTS: Translations<{ title: string; paragraphs: string[]; highlights: string[] }> = {
  fr: {
    title: "Le Chalet Jaïa, votre refuge de charme à Gérardmer",
    paragraphs: [
      "Situé dans un cadre paisible à seulement 8 minutes en voiture du lac de Gérardmer, le Chalet Jaïa vous accueille pour un séjour confortable et lumineux au cœur des Vosges. D’une superficie de 83 m², il peut accueillir jusqu’à 6 personnes avec ses deux chambres et son coin montagne.",
      "Entièrement équipé, le chalet dispose d’une cuisine moderne, d’un espace de vie chaleureux avec poêle à pellets et climatisation, d’une connexion Wi-Fi, ainsi que de tout le nécessaire pour un séjour sans contrainte. Les lits sont faits à votre arrivée et le linge de maison est fourni.",
    ],
    highlights: [
      "83 m² tout confort",
      "2 chambres + coin montagne",
      "Poêle à pellets & climatisation",
      "Cuisine entièrement équipée",
      "Lits faits & serviettes fournis",
      "Arrivée autonome ou accueil personnalisé",
    ],
  },
  en: {
    title: "Chalet Jaïa, your charming hideaway in Gérardmer",
    paragraphs: [
      "Set in peaceful surroundings just 8 minutes by car from Lake Gérardmer, Chalet Jaïa welcomes you for a bright and comfortable stay in the heart of the Vosges mountains. With 83 m² of living space, it sleeps up to 6 guests in two bedrooms and a mountain nook, a cosy extra sleeping area.",
      "The chalet is fully equipped, with a modern kitchen, a warm living area with a pellet stove and air conditioning, Wi-Fi and everything you need for a carefree stay. Beds are made up before you arrive, and towels and bed linen are provided.",
    ],
    highlights: [
      "83 m² with every comfort",
      "2 bedrooms + mountain nook",
      "Pellet stove & air conditioning",
      "Fully equipped kitchen",
      "Beds made up & towels provided",
      "Self check-in or personal welcome",
    ],
  },
};

/** `tone` : couleur de fond, pour garder l'alternance vert / beige selon la page. */
export default function Description({ tone = "green", lang }: { tone?: "beige" | "green"; lang: Lang }) {
    const green = tone === "green";
    const texts = TEXTS[lang];
    return (
        <section className={green ? "section-green" : "section-beige"}>
  <div className="container-section">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center">

      

      {/* Image — cachée sur mobile */}
      <div className="hidden md:block order-2 md:order-1 relative md:h-[450px] w-full overflow-hidden rounded-2xl">
        <Image
          src="/images/chalet/salon/salon3.jpeg"
          alt="Chalet Jaïa"
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 50vw"
          priority
        />
      </div>
{/* Texte */}
      <div className={`order-1 md:order-2 space-y-6 ${green ? "text-white" : "text-[#3a4b3c]"}`}>
        <h2 className="text-2xl md:text-3xl font-bold">
          {texts.title}
        </h2>

        {texts.paragraphs.map((paragraph) => (
          <p key={paragraph} className="text-lg">
            {paragraph}
          </p>
        ))}

        {/* Points clés */}
        <div className={`grid sm:grid-cols-2 gap-2 font-medium pt-2 ${green ? "text-white/90" : "text-[#3a4b3c]/85"}`}>
          {texts.highlights.map((highlight) => (
            <div key={highlight}>• {highlight}</div>
          ))}
        </div>
      </div>
    </div>
  </div>
</section>
    );
}