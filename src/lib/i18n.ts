/** Langues du site : le français garde ses URL d'origine, l'anglais vit sous /en. */
export type Lang = "fr" | "en";

/**
 * Textes d'un composant dans les deux langues. TypeScript refuse un texte présent
 * en français mais oublié en anglais (et inversement).
 */
export type Translations<T> = Record<Lang, T>;

export function otherLang(lang: Lang): Lang {
  return lang === "fr" ? "en" : "fr";
}
