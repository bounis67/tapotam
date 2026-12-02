import { GameRoom } from "@/features/play/game-room";
export const metadata = { title: "Les jeux de frappe" };
export default function GamePage() {
  return (
    <main id="contenu" className="shell practice-hub games-hub">
      <header className="editorial-heading">
        <p className="eyebrow">Mode Jouer</p>
        <h1>À toi de jouer.</h1>
        <p>Choisis la précision ou la vitesse. Chaque formule garde son propre record sur ce navigateur.</p>
      </header>
      <GameRoom />
    </main>
  );
}
