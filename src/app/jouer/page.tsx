import { Playground } from "@/features/play/playground";

export const metadata = { title: "Le défi des cinq mots" };
export default function PlayPage() {
  return <main id="contenu" className="shell session-page"><Playground game /></main>;
}
