import type { Lang, Translations } from "@/lib/i18n";
import { toneClasses, type Tone } from "@/lib/tone";
import {
  Baby,
  Bath,
  BedDouble,
  BookOpen,
  CarFront,
  CookingPot,
  KeyRound,
  ShieldCheck,
  Shirt,
  Thermometer,
  Trees,
  Wifi,
  type LucideIcon,
} from "lucide-react";

interface Amenity {
  title: string;
  icon: LucideIcon;
  items: string[];
}

const TEXTS: Translations<{ title: string; intro: string }> = {
  fr: {
    title: "Ce que propose ce logement",
    intro: "Retrouvez les équipements et attentions prévus pour votre séjour au Chalet Jaïa.",
  },
  en: {
    title: "What this place offers",
    intro: "Here are the amenities and little extras waiting for you at Chalet Jaïa.",
  },
};

const AMENITIES: Translations<Amenity[]> = {
  fr: [
    {
      title: "Salle de bain",
      icon: Bath,
      items: ["Sèche-cheveux", "Lisseur", "Sèche-serviette", "Gel douche et shampoing"],
    },
    {
      title: "Chambres",
      icon: BedDouble,
      items: [
        "2 lits doubles 160 × 200",
        "2 lits simples 80 × 190",
        "Dressing",
        "Volet roulant",
        "Linge de lit",
      ],
    },
    {
      title: "Linge",
      icon: Shirt,
      items: [
        "Lave-linge et sèche-linge",
        "Serviettes et draps",
        "Étendoir à linge",
        "Défroisseur",
      ],
    },
    {
      title: "Divertissement",
      icon: BookOpen,
      items: [
        "Télévision",
        "Tourne-disque et système audio Bluetooth",
        "Livres",
        "Jeux de société",
      ],
    },
    {
      title: "Famille",
      icon: Baby,
      items: [
        "Lit parapluie avec drap-housse, sur demande",
        "Chaise haute pliable, sur demande",
        "Baignoire pour bébé, sur demande",
        "Table à langer",
        "Livres et jouets pour enfants de 5 à 10 ans et de plus de 10 ans",
      ],
    },
    {
      title: "Chauffage et climatisation",
      icon: Thermometer,
      items: ["Climatisation réversible", "Poêle à granulés"],
    },
    {
      title: "Sécurité à la maison",
      icon: ShieldCheck,
      items: [
        "Détecteur de fumée",
        "Trousse de premiers secours",
        "Extincteur",
        "Couverture anti-feu",
      ],
    },
    {
      title: "Internet et bureau",
      icon: Wifi,
      items: ["Wi-Fi", "Espace de travail dédié"],
    },
    {
      title: "Cuisine et salle à manger",
      icon: CookingPot,
      items: [
        "Cuisine équipée pour préparer vos repas",
        "Réfrigérateur et congélateur",
        "Four et four à micro-ondes",
        "Plaque de cuisson à induction avec hotte connectée",
        "Lave-vaisselle",
        "Casseroles, poêles, vaisselle et couverts",
        "Huile, vinaigre, sel et poivre",
        "Bouilloire électrique, grille-pain et robot multifonction",
        "Machines à café Senseo et Tassimo",
      ],
    },
    {
      title: "Extérieur",
      icon: Trees,
      items: [
        "Arrière-cour privée",
        "Espace repas en plein air",
        "Jeux d'extérieur : pétanque et quilles finlandaises",
        "Barbecue électrique et ustensiles de barbecue",
        "Chaises longues",
        "Compost",
      ],
    },
    {
      title: "Parking et installations",
      icon: CarFront,
      items: [
        "Parking privé gratuit pour 2 véhicules, dont 1 place sous abri",
        "Recharge pour véhicule électrique",
        "Local vélo et ski sécurisé",
      ],
    },
    {
      title: "Services",
      icon: KeyRound,
      items: ["Arrivée autonome", "Boîte à clés sécurisée"],
    },
  ],
  en: [
    {
      title: "Bathroom",
      icon: Bath,
      items: [
        "Hairdryer",
        "Hair straightener",
        "Heated towel rail",
        "Shower gel and shampoo",
      ],
    },
    {
      title: "Bedrooms",
      icon: BedDouble,
      items: [
        "2 double beds, 160 × 200 cm",
        "2 single beds, 80 × 190 cm",
        "Walk-in wardrobe",
        "Roller shutters",
        "Bed linen",
      ],
    },
    {
      title: "Laundry",
      icon: Shirt,
      items: [
        "Washing machine and tumble dryer",
        "Towels and sheets",
        "Clothes drying rack",
        "Garment steamer",
      ],
    },
    {
      title: "Entertainment",
      icon: BookOpen,
      items: [
        "Television",
        "Record player and Bluetooth sound system",
        "Books",
        "Board games",
      ],
    },
    {
      title: "Family",
      icon: Baby,
      items: [
        "Travel cot with fitted sheet, on request",
        "Folding high chair, on request",
        "Baby bath, on request",
        "Changing table",
        "Books and toys for children aged 5 to 10 and over 10",
      ],
    },
    {
      title: "Heating and air conditioning",
      icon: Thermometer,
      items: [
        "Reversible air conditioning (heating and cooling)",
        "Pellet stove",
      ],
    },
    {
      title: "Home safety",
      icon: ShieldCheck,
      items: [
        "Smoke detector",
        "First aid kit",
        "Fire extinguisher",
        "Fire blanket",
      ],
    },
    {
      title: "Internet and office",
      icon: Wifi,
      items: [
        "Wi-Fi",
        "Dedicated workspace",
      ],
    },
    {
      title: "Kitchen and dining",
      icon: CookingPot,
      items: [
        "Kitchen equipped for cooking your own meals",
        "Fridge and freezer",
        "Oven and microwave",
        "Induction hob with connected extractor hood",
        "Dishwasher",
        "Pots, pans, crockery and cutlery",
        "Oil, vinegar, salt and pepper",
        "Electric kettle, toaster and food processor",
        "Senseo and Tassimo coffee machines",
      ],
    },
    {
      title: "Outdoors",
      icon: Trees,
      items: [
        "Private backyard",
        "Outdoor dining area",
        "Outdoor games: pétanque and Finnish skittles (mölkky)",
        "Electric barbecue and barbecue utensils",
        "Sun loungers",
        "Compost bin",
      ],
    },
    {
      title: "Parking and facilities",
      icon: CarFront,
      items: [
        "Free private parking for 2 vehicles, including 1 covered space",
        "Electric vehicle charging",
        "Secure bike and ski storage room",
      ],
    },
    {
      title: "Services",
      icon: KeyRound,
      items: [
        "Self check-in",
        "Secure key box",
      ],
    },
  ],
};

/** `tone` : couleur de fond selon la position dans la page (alternance beige / vert). */
export default function Equipements({ tone = "beige", lang }: { tone?: Tone; lang: Lang }) {
  const t = toneClasses(tone);
  const texts = TEXTS[lang];
  return (
    <section className={t.section}>
      <div className="container-section">
        <div className="mb-8 max-w-3xl">
          <h2 className={t.title}>{texts.title}</h2>
          <p className={t.muted}>
            {texts.intro}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {AMENITIES[lang].map(({ title, icon: Icon, items }) => (
            <section key={title} className="card">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3a4b3c]/10">
                  <Icon className="h-5 w-5 text-[#3a4b3c]" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-bold text-[#3a4b3c]">{title}</h3>
              </div>
              <ul className="space-y-2">
                {items.map((item) => (
                  <li key={item} className="flex gap-2 text-sm leading-relaxed text-[#3a4b3c]/75">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3a4b3c]/50" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
