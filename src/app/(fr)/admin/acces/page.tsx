import { isAdmin } from "@/lib/adminAuth";
import AccessGate from "./accessGate";

export const dynamic = "force-dynamic";

// Pas de redirection serveur ici : le navigateur conserverait le #clé dans l'URL de destination.
export default async function AccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { deconnecte } = await searchParams;

  return (
    <div className="container-section flex justify-center py-16">
      <div className="card w-full max-w-md text-center">
        <h1 className="text-2xl font-bold text-[#3a4b3c]">Espace propriétaire</h1>
        <AccessGate alreadyAdmin={await isAdmin()} loggedOut={deconnecte === "1"} />
      </div>
    </div>
  );
}
