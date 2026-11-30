/**
 * Couleur de fond d'une section. Les pages alternent beige / vert : chaque section
 * réutilisable accepte un `tone` pour s'adapter à sa position dans la page.
 */
export type Tone = "beige" | "green";

export function toneClasses(tone: Tone) {
  const green = tone === "green";
  return {
    green,
    section: green ? "section-green" : "section-beige",
    title: green ? "title-section-green" : "title-section-beige",
    /** Texte d'introduction sous le titre. */
    muted: green ? "text-white/70" : "text-muted",
    /** Texte fort (sous-titres hors carte). */
    strong: green ? "text-white" : "text-[#3a4b3c]",
    /** Carte posée sur le fond (translucide sur vert, blanche sur beige). */
    panel: green ? "card-dark" : "card",
    panelTitle: green ? "text-white" : "text-[#3a4b3c]",
    panelText: green ? "text-white/70" : "text-[#3a4b3c]/70",
    dot: green ? "bg-[#EBE2D6]/50" : "bg-[#3a4b3c]/30",
  };
}
