import { Playground } from "@/features/play/playground";
import { QuickPractice } from "@/features/practice/quick-practice";

export const metadata = { title: "Frappe libre" };
export default function FreePage() {
  return <main id="contenu" className="shell session-page"><Playground /><QuickPractice /></main>;
}
