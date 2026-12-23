import type { Lang } from "@/lib/i18n";

/** Photos d'origine du site (dossier public/images/chalet), utilisées tant que la galerie n'a pas été modifiée dans l'admin. */

export const PHOTO_CATEGORIES = [
  "Salon & séjour",
  "Cuisine",
  "Extérieur",
  "Chambre du bas",
  "Chambre du haut",
  "Coin montagne",
  "Salle de bain",
  "Toilettes",
  "Entrée",
  "Local technique",
] as const;

export type PhotoCategory = (typeof PHOTO_CATEGORIES)[number];

export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  category: PhotoCategory;
  /** Affichée dans l'aperçu de la page d'accueil. */
  featured?: boolean;
}

const galleryFolders: { directory: string; category: PhotoCategory; files: string[] }[] = [
    {
        directory: "chambre-bas",
        category: "Chambre du bas",
        files: ["chambre4.jpg", "chambre5.jpg", "chambre7.jpg", "IMG-20260908-WA0092.jpg", "IMG-20260908-WA0098.jpg", "IMG-20260908-WA0183 (1).jpg"],
    },
    {
        directory: "chambre-haut",
        category: "Chambre du haut",
        files: ["Chambre haut1.jpg", "Chambre haut2.JPG", "Chambre haut3.JPG", "Chambre haut5.jpg", "Chambre haut6.jpg", "chambre6.jpg"],
    },
    {
        directory: "coin-montagne",
        category: "Coin montagne",
        files: ["coin montagne1.jpg", "coin montagne2.jpg", "coin montagne3.jpg", "coin montagne5.jpeg", "coin montagne6.jpg", "coin montagne7.jpeg", "coin montagne8.jpeg", "coin montagne9.jpeg", "coin montagne10.jpeg", "coin montagne12.jpg", "coin montagne13.jpg", "coin montagne14.jpg"],
    },
    {
        directory: "cuisine",
        category: "Cuisine",
        files: ["cuisine 5.jpg", "cuisine1.jpg", "cuisine3.jpeg", "cuisine6.jpg", "cuisine8.jpg", "cuisine9.jpeg", "cuisine10.jpeg"],
    },
    {
        directory: "entree",
        category: "Entr\u00e9e",
        files: ["entr\u00e9e1.jpeg", "entr\u00e9e2.jpg", "entr\u00e9e3.jpeg"],
    },
    {
        directory: "exterieur",
        category: "Ext\u00e9rieur",
        files: ["exterieur1.jpg", "exterieur2.jpg", "exterieur3.jpg", "exterieur4.jpg", "exterieur5.jpg", "exterieur6.jpg", "exterieur7.jpg", "exterieur8.jpg", "exterieur9.jpg", "exterieur10.jpg", "exterieur11.jpg", "exterieur12.jpg", "exterieur13.jpg", "exterieur15.jpg", "exterieur16.jpg", "exterieur18.jpg", "exterieur19.jpg", "exterieur20.jpg", "exterieur21.jpg", "exterieur22.jpg", "exterieur24.jpg", "exterieur25.jpg", "exterieur26.jpg", "exterieur28.jpg", "exterieur29.jpg", "exterieur30.jpg"],
    },
    {
        directory: "local-technique",
        category: "Local technique",
        files: ["local technique1.jpg", "local technique2.jpg"],
    },
    {
        directory: "salle",
        category: "Salon & s\u00e9jour",
        files: ["salle1.jpeg", "salle2.JPG", "salle3.JPG", "salle4.JPG", "salle5.jpg", "salle6.jpg", "salle7.jpg", "salle8.jpg", "salle9.jpg", "salle10.jpg"],
    },
    {
        directory: "salle-de-bain",
        category: "Salle de bain",
        files: ["salle de bain1.jpeg", "salle de bain2.jpg", "salle de bain4.jpg", "salle de bain5.jpeg", "salle de bain6.jpeg", "salle de bain8.jpg"],
    },
    {
        directory: "salon",
        category: "Salon & s\u00e9jour",
        files: ["salon1.jpeg", "salon2.jpeg", "salon3.jpeg", "salon4.JPG", "salon5.jpeg", "salon6.jpeg", "salon7.jpg", "salon8.jpeg", "salon9.jpg", "salon10.JPG", "salon11.jpeg", "salon12.jpg", "salon13.jpg", "salon14.jpg", "salon15.jpg", "salon16.jpg"],
    },
    {
        directory: "toilette",
        category: "Toilettes",
        files: ["toilette-deco-vase-etagere.jpg", "toilette-wc-suspendu-derouleur.jpg"],
    },
];

const galleryFolderOrder = [
    "entree",
    "salon",
    "salle",
    "cuisine",
    "chambre-bas",
    "chambre-haut",
    "coin-montagne",
    "salle-de-bain",
    "toilette",
    "exterieur",
    "local-technique",
];


const FEATURED = new Set([
  "/images/chalet/salon/salon1.jpeg",
  "/images/chalet/cuisine/cuisine1.jpg",
  "/images/chalet/chambre-haut/Chambre%20haut1.jpg",
  "/images/chalet/salle-de-bain/salle%20de%20bain1.jpeg",
]);

export const DEFAULT_GALLERY: GalleryPhoto[] = [...galleryFolders]
  .sort((a, b) => galleryFolderOrder.indexOf(a.directory) - galleryFolderOrder.indexOf(b.directory))
  .flatMap(({ directory, category, files }) =>
    files.map((file) => {
      const src = "/images/chalet/" + directory + "/" + encodeURIComponent(file);
      return {
        id: src,
        src,
        alt: category + " - " + file.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
        category,
        ...(FEATURED.has(src) ? { featured: true } : {}),
      };
    }),
  );

const ROOM_DESCRIPTIONS: Record<PhotoCategory, string> = {
  "Salon & séjour": "Salon et séjour",
  Cuisine: "Cuisine équipée",
  Extérieur: "Extérieur",
  "Chambre du bas": "Chambre du rez-de-chaussée",
  "Chambre du haut": "Chambre à l'étage",
  "Coin montagne": "Coin montagne",
  "Salle de bain": "Salle de bain",
  Toilettes: "Toilettes",
  Entrée: "Entrée",
  "Local technique": "Local à skis et vélos",
};

/**
 * Remplace les descriptions automatiques (« Pièce - nom de fichier ») par un texte utile aux
 * moteurs de recherche et aux lecteurs d'écran. Les descriptions saisies dans l'admin sont conservées.
 */
export function withDescriptiveAlts(photos: GalleryPhoto[]): GalleryPhoto[] {
  const counters = new Map<PhotoCategory, number>();
  return photos.map((photo) => {
    const n = (counters.get(photo.category) ?? 0) + 1;
    counters.set(photo.category, n);
    const isAutomatic = photo.alt.startsWith(`${photo.category} - `) || photo.alt === `${photo.category} - Chalet Jaïa`;
    if (!isAutomatic) return photo;
    const room = ROOM_DESCRIPTIONS[photo.category] ?? photo.category;
    return { ...photo, alt: `${room} du Chalet Jaïa, chalet à louer à Gérardmer (Vosges) — photo ${n}` };
  });
}

/** Noms des pièces dans la galerie anglaise (l'admin et les données enregistrées restent en français). */
export const CATEGORY_LABELS_EN: Record<PhotoCategory, string> = {
  "Salon & séjour": "Living room",
  Cuisine: "Kitchen",
  Extérieur: "Outdoors",
  "Chambre du bas": "Ground-floor bedroom",
  "Chambre du haut": "Upstairs bedroom",
  "Coin montagne": "Mountain nook",
  "Salle de bain": "Bathroom",
  Toilettes: "Toilet",
  Entrée: "Entrance",
  "Local technique": "Ski and bike storage",
};

/**
 * Descriptions des photos dans la langue de la page. Celles saisies dans l'admin sont en français :
 * la version anglaise décrit donc chaque photo d'après sa pièce.
 */
export function localizeAlts(photos: GalleryPhoto[], lang: Lang): GalleryPhoto[] {
  if (lang === "fr") return photos;
  const counters = new Map<PhotoCategory, number>();
  return photos.map((photo) => {
    const n = (counters.get(photo.category) ?? 0) + 1;
    counters.set(photo.category, n);
    const room = CATEGORY_LABELS_EN[photo.category] ?? "Photo";
    return { ...photo, alt: `${room} at Chalet Jaïa, holiday chalet to rent in Gérardmer (Vosges, France) — photo ${n}` };
  });
}
