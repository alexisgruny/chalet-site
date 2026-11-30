"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { uploadPresigned } from "@vercel/blob/client";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import { PHOTO_CATEGORIES, type GalleryPhoto, type PhotoCategory } from "@/lib/galleryDefaults";
import {
  addPhotosAction,
  deletePhotoAction,
  movePhotoAction,
  toggleFeaturedAction,
  updatePhotoAction,
  type ActionResult,
} from "../../actions";

const MAX_SIDE = 2400;
const JPEG_QUALITY = 0.85;

/** Réduit la photo dans le navigateur (photos de téléphone de 5-10 Mo → ~500 Ko). */
async function compressImage(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(`« ${file.name} » : format non pris en charge (utilisez JPEG, PNG ou WebP).`);
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Compression impossible."))), "image/jpeg", JPEG_QUALITY),
  );
}

function slugify(name: string): string {
  return (
    name
      .replace(/\.[^.]+$/, "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "photo"
  );
}

function Uploader({ onDone }: { onDone: (result: ActionResult) => void }) {
  const [category, setCategory] = useState<PhotoCategory>(PHOTO_CATEGORIES[0]);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const list = Array.from(files).slice(0, 30);
    setProgress({ done: 0, total: list.length });
    const uploaded: { url: string; category: PhotoCategory }[] = [];
    const errors: string[] = [];

    for (const file of list) {
      try {
        const blob = await compressImage(file);
        const result = await uploadPresigned(`galerie/${slugify(file.name)}.jpg`, blob, {
          access: "public",
          handleUploadUrl: "/api/admin/upload",
          contentType: "image/jpeg",
        });
        uploaded.push({ url: result.url, category });
      } catch (error) {
        errors.push(error instanceof Error ? error.message : `« ${file.name} » : envoi impossible.`);
      }
      setProgress((current) => current && { ...current, done: current.done + 1 });
    }

    let result: ActionResult = {};
    if (uploaded.length > 0) result = await addPhotosAction(uploaded);
    setProgress(null);
    if (inputRef.current) inputRef.current.value = "";

    if (result.error) errors.unshift(result.error);
    onDone(
      errors.length > 0
        ? { error: errors.join(" ") }
        : { ok: true, message: `${uploaded.length} photo${uploaded.length > 1 ? "s ajoutées" : " ajoutée"} dans « ${category} ».` },
    );
  }

  return (
    <div className="card flex flex-col gap-4 md:flex-row md:items-end">
      <div className="md:w-64">
        <label htmlFor="upload-category" className="label-field">
          Pièce
        </label>
        <select
          id="upload-category"
          value={category}
          onChange={(e) => setCategory(e.target.value as PhotoCategory)}
          className="input-field"
          disabled={progress !== null}
        >
          {PHOTO_CATEGORIES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>
      <label
        className={`btn-primary cursor-pointer gap-2 ${progress ? "pointer-events-none opacity-70" : ""}`}
        aria-disabled={progress !== null}
      >
        {progress ? <Loader2 size={18} className="animate-spin" /> : <ImagePlus size={18} />}
        {progress ? `Envoi ${progress.done}/${progress.total}…` : "Ajouter des photos"}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/*"
          multiple
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </label>
      <p className="text-xs text-[#3a4b3c]/50 md:ml-auto md:max-w-56">
        Plusieurs photos à la fois possible (30 max). Elles sont réduites automatiquement avant l&apos;envoi.
      </p>
    </div>
  );
}

function PhotoCard({
  photo,
  isFirst,
  isLast,
  onResult,
}: {
  photo: GalleryPhoto;
  isFirst: boolean;
  isLast: boolean;
  onResult: (result: ActionResult) => void;
}) {
  const [pending, startTransition] = useTransition();
  const [alt, setAlt] = useState(photo.alt);

  function run(action: () => Promise<ActionResult>) {
    startTransition(async () => {
      const result = await action();
      if (result.error) onResult(result);
    });
  }

  const iconButton =
    "inline-flex h-9 w-9 items-center justify-center rounded-full transition disabled:opacity-30 hover:bg-[#3a4b3c]/10";

  return (
    <li className={`card flex flex-col gap-3 p-3 transition ${pending ? "opacity-60" : ""}`}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#EBE2D6]">
        <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 50vw, 240px" className="object-cover" />
        {photo.featured && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#3a4b3c] px-2 py-1 text-xs font-semibold text-[#EBE2D6]">
            <Star size={12} fill="currentColor" /> Accueil
          </span>
        )}
      </div>

      <select
        value={photo.category}
        onChange={(e) => run(() => updatePhotoAction(photo.id, { category: e.target.value }))}
        className="input-field py-2 text-xs"
        aria-label="Pièce"
        disabled={pending}
      >
        {PHOTO_CATEGORIES.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
      <input
        value={alt}
        maxLength={150}
        onChange={(e) => setAlt(e.target.value)}
        onBlur={() => alt.trim() && alt !== photo.alt && run(() => updatePhotoAction(photo.id, { alt }))}
        className="input-field py-2 text-xs"
        aria-label="Description de la photo"
        placeholder="Description"
      />

      <div className="flex items-center justify-between">
        <div className="flex">
          <button type="button" disabled={pending || isFirst} onClick={() => run(() => movePhotoAction(photo.id, -1))} className={iconButton} aria-label="Monter">
            <ArrowUp size={16} />
          </button>
          <button type="button" disabled={pending || isLast} onClick={() => run(() => movePhotoAction(photo.id, 1))} className={iconButton} aria-label="Descendre">
            <ArrowDown size={16} />
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => toggleFeaturedAction(photo.id))}
            className={`${iconButton} ${photo.featured ? "text-amber-500" : ""}`}
            aria-label={photo.featured ? "Retirer de la page d'accueil" : "Afficher sur la page d'accueil"}
            aria-pressed={Boolean(photo.featured)}
          >
            <Star size={16} fill={photo.featured ? "currentColor" : "none"} />
          </button>
        </div>
        <button
          type="button"
          disabled={pending}
          onClick={() => window.confirm("Retirer cette photo du site ?") && run(() => deletePhotoAction(photo.id))}
          className={`${iconButton} text-red-700 hover:bg-red-50`}
          aria-label="Supprimer la photo"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </li>
  );
}

export default function PhotoManager({ photos, uploadEnabled }: { photos: GalleryPhoto[]; uploadEnabled: boolean }) {
  const [filter, setFilter] = useState<PhotoCategory | "Toutes">("Toutes");
  const [notice, setNotice] = useState<ActionResult>({});

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const photo of photos) map.set(photo.category, (map.get(photo.category) ?? 0) + 1);
    return map;
  }, [photos]);

  const visible = filter === "Toutes" ? photos : photos.filter((photo) => photo.category === filter);
  const featuredCount = photos.filter((photo) => photo.featured).length;

  return (
    <div className="space-y-5">
      {uploadEnabled && <Uploader onDone={setNotice} />}

      {(notice.error || notice.message) && (
        <p
          role={notice.error ? "alert" : "status"}
          className={`rounded-xl px-4 py-3 text-sm ${notice.error ? "bg-red-50 text-red-700" : "bg-green-50 text-green-800"}`}
        >
          {notice.error ?? notice.message}
          <button type="button" onClick={() => setNotice({})} className="ml-3 font-semibold underline">
            OK
          </button>
        </p>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filtrer par pièce">
        {(["Toutes", ...PHOTO_CATEGORIES] as const).map((item) => {
          const count = item === "Toutes" ? photos.length : (counts.get(item) ?? 0);
          return (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              aria-pressed={filter === item}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                filter === item ? "bg-[#3a4b3c] text-white" : "bg-white text-[#3a4b3c] hover:bg-[#3a4b3c]/10"
              }`}
            >
              {item} <span className="opacity-60">{count}</span>
            </button>
          );
        })}
      </div>
      <p className="text-xs text-[#3a4b3c]/60">
        <Star size={12} className="inline" /> {featuredCount}/4 photos sur la page d&apos;accueil · les flèches déplacent une
        photo au sein de sa pièce.
      </p>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {visible.map((photo) => {
          const sameCategory = photos.filter((item) => item.category === photo.category);
          return (
            <PhotoCard
              key={`${photo.id}-${photo.alt}`}
              photo={photo}
              isFirst={sameCategory[0]?.id === photo.id}
              isLast={sameCategory.at(-1)?.id === photo.id}
              onResult={setNotice}
            />
          );
        })}
      </ul>
    </div>
  );
}
