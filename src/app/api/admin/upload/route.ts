import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/adminAuth";

const MAX_BYTES = 15 * 1024 * 1024;

/** Délivre un jeton d'envoi direct vers Vercel Blob, réservé à l'admin connecté. */
export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Session expirée : rouvrez votre lien d'accès." }, { status: 401 });
  }

  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await isAdmin())) throw new Error("Session expirée, reconnectez-vous.");
        if (!pathname.startsWith("galerie/")) throw new Error("Chemin invalide.");
        return {
          allowedContentTypes: ["image/jpeg", "image/png", "image/webp"],
          maximumSizeInBytes: MAX_BYTES,
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("[admin/upload]", error);
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
