import { requireAdmin } from "@/lib/adminAuth";
import { getPricingFresh } from "@/lib/content";
import PricingForm from "./pricingForm";

export default async function PricingAdmin() {
  // Le layout et la page sont rendus en parallèle : chaque page vérifie elle-même la session.
  await requireAdmin();
  const pricing = await getPricingFresh();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-[#3a4b3c]">Tarifs</h1>
        <p className="text-muted mt-1 max-w-2xl">
          Modifiez les prix puis cliquez sur « Enregistrer » : la page Tarifs du site est mise à jour immédiatement.
        </p>
      </div>
      <PricingForm initial={pricing} />
    </div>
  );
}
