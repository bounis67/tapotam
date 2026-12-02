import { FreeStudio } from "@/features/play/free-studio";
import { QuickPractice } from "@/features/practice/quick-practice";
export const metadata = { title: "Frappe libre" };
export default function FreePage() {
  return (
    <main id="contenu" className="shell practice-hub">
      <header className="editorial-heading">
        <p className="eyebrow">Mode Libre</p>
        <h1>Frappe libre.</h1>
        <p>
          Choisis un passage ou ajoute le tien. Travaille à ton rythme et reprends ta lecture sur cet
          appareil.
        </p>
      </header>
      <FreeStudio />
      <QuickPractice />
    </main>
  );
}
