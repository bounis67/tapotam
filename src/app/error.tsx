"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="contenu" className="shell account-page">
      <section className="work-panel">
        <h1>Un contretemps.</h1>
        <p className="lede">La page n’a pas pu être chargée. Tu peux réessayer ou revenir à l’accueil.</p>
        <div className="hero-buttons">
          <button className="button primary" onClick={reset}>
            Réessayer
          </button>
          <Link href="/">Accueil</Link>
        </div>
      </section>
    </main>
  );
}
