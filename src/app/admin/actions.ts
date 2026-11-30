"use server";

import { del } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { assertAdmin, loginWithKey, logout } from "@/lib/adminAuth";
import { invalidateAvailability } from "@/lib/availability";
import { addDirectBooking, deleteDirectBooking, findOverlaps, isIsoDate } from "@/lib/calendar";
import { getGalleryFresh, saveGallery, savePricing } from "@/lib/content";
import { PHOTO_CATEGORIES, type GalleryPhoto, type PhotoCategory } from "@/lib/galleryDefaults";
import { parsePricing } from "@/lib/pricing";

export interface ActionResult {
  ok?: boolean;
  error?: string;
  message?: string;
  /** Périodes en conflit (ajout de réservation). */
  conflicts?: { start: string; end: string; source: string }[];
}

const MAX_FEATURED = 4;
const MAX_ALT = 150;

function fail(error: unknown): ActionResult {
  console.error("[admin]", error);
  return { error: error instanceof Error ? error.message : "Une erreur est survenue." };
}

// ── Connexion ──────────────────────────────────────────────────────────────

/** Appelée par /admin/acces avec la clé lue après le # du lien. */
export async function accessAction(key: string): Promise<ActionResult> {
  if (typeof key !== "string" || key.length === 0 || key.length > 256) return { error: "Lien d'accès incomplet." };
  try {
    const result = await loginWithKey(key);
    return result.error ? { error: result.error } : { ok: true };
  } catch (error) {
    return fail(error);
  }
}

export async function logoutAction(): Promise<void> {
  await logout();
  redirect("/admin/acces?deconnecte=1");
}

// ── Calendrier ─────────────────────────────────────────────────────────────

export async function addBookingAction(_: ActionResult, formData: FormData): Promise<ActionResult> {
  try {
    await assertAdmin();
    const start = formData.get("start");
    const end = formData.get("end");
    const note = String(formData.get("note") ?? "").trim().slice(0, 200);
    const force = formData.get("force") === "on";

    if (!isIsoDate(start) || !isIsoDate(end)) return { error: "Choisissez une date d'arrivée et une date de départ." };
    if (end <= start) return { error: "La date de départ doit être après la date d'arrivée." };

    if (!force) {
      const overlaps = await findOverlaps(start, end);
      if (overlaps.length > 0) {
        return {
          error: "Ces dates chevauchent une période déjà bloquée.",
          conflicts: overlaps.map(({ start, end, source }) => ({ start, end, source })),
        };
      }
    }

    await addDirectBooking({ start, end, note: note || undefined });
    invalidateAvailability();
    revalidatePath("/admin/calendrier");
    return { ok: true, message: "Dates bloquées. Elles apparaissent sur le site et seront transmises à SuperHote." };
  } catch (error) {
    return fail(error);
  }
}

export async function deleteBookingAction(id: string): Promise<ActionResult> {
  try {
    await assertAdmin();
    if (!(await deleteDirectBooking(id))) return { error: "Réservation introuvable." };
    invalidateAvailability();
    revalidatePath("/admin/calendrier");
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

// ── Tarifs ─────────────────────────────────────────────────────────────────

export async function savePricingAction(input: unknown): Promise<ActionResult> {
  try {
    await assertAdmin();
    const { pricing, error } = parsePricing(input);
    if (!pricing) return { error };
    await savePricing(pricing);
    revalidatePath("/admin/tarifs");
    return { ok: true, message: "Tarifs enregistrés : ils sont déjà en ligne." };
  } catch (error) {
    return fail(error);
  }
}

// ── Photos ─────────────────────────────────────────────────────────────────

function isCategory(value: unknown): value is PhotoCategory {
  return typeof value === "string" && (PHOTO_CATEGORIES as readonly string[]).includes(value);
}

function isBlobUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}

async function updateGallery(mutate: (photos: GalleryPhoto[]) => GalleryPhoto[] | string): Promise<ActionResult> {
  try {
    await assertAdmin();
    const result = mutate(await getGalleryFresh());
    if (typeof result === "string") return { error: result };
    await saveGallery(result);
    revalidatePath("/admin/photos");
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

export async function addPhotosAction(items: { url: string; category: string; alt?: string }[]): Promise<ActionResult> {
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) return { error: "Aucune photo à ajouter." };
  if (!items.every((item) => isBlobUrl(item.url) && isCategory(item.category))) return { error: "Photo invalide." };

  return updateGallery((photos) => {
    const added: GalleryPhoto[] = items.map((item) => ({
      id: item.url,
      src: item.url,
      category: item.category as PhotoCategory,
      alt: (item.alt?.trim() || `${item.category} - Chalet Jaïa`).slice(0, MAX_ALT),
    }));
    // Les nouvelles photos sont placées en tête de leur catégorie.
    const firstOfCategory = photos.findIndex((photo) => photo.category === added[0].category);
    const index = firstOfCategory === -1 ? photos.length : firstOfCategory;
    return [...photos.slice(0, index), ...added, ...photos.slice(index)];
  });
}

export async function updatePhotoAction(id: string, changes: { alt?: string; category?: string }): Promise<ActionResult> {
  if (changes.category !== undefined && !isCategory(changes.category)) return { error: "Pièce invalide." };
  if (changes.alt !== undefined && (typeof changes.alt !== "string" || changes.alt.length > MAX_ALT)) {
    return { error: `La description doit faire au plus ${MAX_ALT} caractères.` };
  }

  return updateGallery((photos) => {
    if (!photos.some((photo) => photo.id === id)) return "Photo introuvable.";
    return photos.map((photo) =>
      photo.id === id
        ? {
            ...photo,
            ...(changes.alt !== undefined ? { alt: changes.alt.trim() || photo.alt } : {}),
            ...(changes.category !== undefined ? { category: changes.category as PhotoCategory } : {}),
          }
        : photo,
    );
  });
}

export async function movePhotoAction(id: string, direction: -1 | 1): Promise<ActionResult> {
  return updateGallery((photos) => {
    const index = photos.findIndex((photo) => photo.id === id);
    if (index === -1) return "Photo introuvable.";
    // Échange avec la photo voisine de la même pièce, pour que l'ordre reste lisible par catégorie.
    const category = photos[index].category;
    let target = index + direction;
    while (target >= 0 && target < photos.length && photos[target].category !== category) target += direction;
    if (target < 0 || target >= photos.length) return photos;
    const next = [...photos];
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  });
}

export async function toggleFeaturedAction(id: string): Promise<ActionResult> {
  return updateGallery((photos) => {
    const photo = photos.find((item) => item.id === id);
    if (!photo) return "Photo introuvable.";
    if (!photo.featured && photos.filter((item) => item.featured).length >= MAX_FEATURED) {
      return `${MAX_FEATURED} photos maximum sur la page d'accueil : retirez-en une d'abord.`;
    }
    return photos.map((item) => (item.id === id ? { ...item, featured: !item.featured } : item));
  });
}

export async function deletePhotoAction(id: string): Promise<ActionResult> {
  let removed: GalleryPhoto | undefined;
  const result = await updateGallery((photos) => {
    removed = photos.find((photo) => photo.id === id);
    if (!removed) return "Photo introuvable.";
    return photos.filter((photo) => photo.id !== id);
  });

  // Les photos envoyées depuis l'admin sont aussi effacées du stockage ; celles d'origine restent dans le code.
  if (result.ok && removed && isBlobUrl(removed.src)) {
    try {
      await del(removed.src);
    } catch (error) {
      console.error("[admin] suppression du fichier impossible :", error);
    }
  }
  return result;
}
