import { requireAdmin } from "@/lib/adminAuth";
import AdminNav from "./adminNav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <>
      <AdminNav />
      <div className="container-section py-8 md:py-10">{children}</div>
    </>
  );
}
