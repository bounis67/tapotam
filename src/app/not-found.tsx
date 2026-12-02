import Link from "next/link";
export default function NotFound() {
  return (
    <main id="contenu" className="shell account-page">
      <section className="work-panel">
        <p className="eyebrow">Erreur 404</p>
        <h1>Page introuvable.</h1>
        <p className="lede">Retrouve tes leçons depuis l’atelier.</p>
        <Link className="button primary" href="/">
          Retour à l’accueil
        </Link>
      </section>
    </main>
  );
}
