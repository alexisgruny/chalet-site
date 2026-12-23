import HomePage from "@/components/page/homePage";

// L'aperçu de la galerie suit les photos choisies dans l'admin.
export const revalidate = 3600;

export default function Page() {
  return <HomePage lang="en" />;
}
