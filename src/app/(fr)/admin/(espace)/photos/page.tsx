import { requireAdmin } from "@/lib/adminAuth";
import { getGalleryFresh } from "@/lib/content";
import PhotoManager from "./photoManager";

export default async function PhotosAdmin() {
  // Le layout et la page sont rendus en parallèle : chaque page vérifie elle-même la session.
  await requireAdmin();
  const photos = await getGalleryFresh();
  // Stores Blob récents : OIDC + BLOB_STORE_ID ; anciens : BLOB_READ_WRITE_TOKEN.
  const uploadEnabled = Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-[#3a4b3c]">Photos</h1>
        <p className="text-muted mt-1 max-w-2xl">
          Ajoutez des photos depuis votre téléphone ou votre ordinateur, choisissez la pièce, et marquez d&apos;une étoile
          les 4 photos de la page d&apos;accueil. Les changements sont visibles tout de suite sur la galerie.
        </p>
        {!uploadEnabled && (
          <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
            L&apos;envoi de nouvelles photos n&apos;est pas encore activé (stockage Vercel Blob à relier au projet). Vous
            pouvez déjà classer, réordonner et retirer les photos existantes.
          </p>
        )}
      </div>
      <PhotoManager photos={photos} uploadEnabled={uploadEnabled} />
    </div>
  );
}
