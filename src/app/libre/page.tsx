import Link from "next/link";
import { ArrowRight, BookOpen, Library, TextCursorInput } from "lucide-react";
import { FreeStudio } from "@/features/play/free-studio";
import { QuickPractice } from "@/features/practice/quick-practice";
import { BookContents, BookCredits } from "@/features/reading/book-notes";
import { bookId } from "@/features/reading/text";
import { bookInfo, contents } from "@/features/reading/catalog";
import "./reading.css";

export const metadata = { title: "Frappe libre" };
export default async function FreePage({ searchParams }: PageProps<"/libre">) {
  const shorts = (await searchParams).onglet === "textes";
  return (
    <main id="contenu" className="shell reading-home">
      <nav className="read-tabs" aria-label="Choisir un texte">
        <Link href="/libre" aria-current={!shorts ? "page" : undefined}>
          <Library size={16} /> Livres
        </Link>
        <Link href="/libre?onglet=textes" aria-current={shorts ? "page" : undefined}>
          <TextCursorInput size={16} /> Textes et échauffements
        </Link>
      </nav>
      {shorts ? (
        <>
          <header className="editorial-heading">
            <h1>Textes courts.</h1>
            <p>Choisis un passage, apporte ton texte ou échauffe-toi quelques minutes.</p>
          </header>
          <FreeStudio />
          <QuickPractice />
        </>
      ) : (
        <>
          <div className="library-spread">
            <div className="jacket-stage" aria-hidden="true">
              <div className="book-jacket">
                <span className="jacket-author">Jules Verne</span>
                <strong>
                  Le Tour
                  <br />
                  du monde
                </strong>
                <span>en quatre-vingts jours</span>
                <svg viewBox="0 0 220 122" className="jacket-globe" fill="none" stroke="currentColor">
                  <circle cx="110" cy="61" r="52" />
                  <ellipse cx="110" cy="61" rx="26" ry="52" />
                  <ellipse cx="110" cy="61" rx="52" ry="23" />
                  <path d="M58 61h104M110 9v104" />
                  <ellipse cx="110" cy="61" rx="87" ry="16" transform="rotate(-23 110 61)" />
                  <circle cx="184" cy="31" r="4" fill="currentColor" />
                </svg>
                <span className="jacket-date">1873</span>
              </div>
            </div>
            <div className="library-copy">
              <p className="reader-kicker">Mode libre · Roman d’aventures</p>
              <h1>Lire au clavier.</h1>
              <h2>{bookInfo.title}</h2>
              <p className="book-byline">
                {bookInfo.author} · {contents.length} chapitres
              </p>
              <p>
                Accompagne Phileas Fogg depuis Londres, une phrase après l’autre. Tu choisis la longueur du
                passage. Le livre garde ta place.
              </p>
              <Link className="button primary" href={"/libre/" + bookId}>
                <BookOpen size={17} /> Ouvrir le livre <ArrowRight size={16} />
              </Link>
            </div>
          </div>
          <BookContents />
          <BookCredits />
        </>
      )}
    </main>
  );
}
