import { issueSignedToken } from "@vercel/blob";
import { handleUploadPresigned, type HandleUploadPresignedBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/adminAuth";

const MAX_BYTES = 15 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const TOKEN_LIFETIME_MS = 10 * 60 * 1000;

/**
 * Délivre une URL d'envoi direct vers Vercel Blob, réservée à l'admin connecté.
 * Mode « presigned » : fonctionne avec l'authentification OIDC des stores Blob récents
 * (BLOB_STORE_ID, sans BLOB_READ_WRITE_TOKEN).
 */
export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Session expirée : rouvrez votre lien d'accès." }, { status: 401 });
  }

  let body: HandleUploadPresignedBody;
  try {
    body = (await request.json()) as HandleUploadPresignedBody;
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  try {
    const result = await handleUploadPresigned({
      body,
      request,
      getSignedToken: async (pathname) => {
        if (!pathname.startsWith("galerie/") || pathname.includes("..")) throw new Error("Chemin invalide.");
        const token = await issueSignedToken({
          pathname: "galerie/*",
          operations: ["put"],
          allowedContentTypes: ALLOWED_TYPES,
          maximumSizeInBytes: MAX_BYTES,
          validUntil: Date.now() + TOKEN_LIFETIME_MS,
        });
        return {
          token,
          urlOptions: { allowedContentTypes: ALLOWED_TYPES, maximumSizeInBytes: MAX_BYTES, addRandomSuffix: true },
        };
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("[admin/upload]", error);
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
