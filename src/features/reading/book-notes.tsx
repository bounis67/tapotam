import Link from "next/link";
import { bookInfo, contents } from "./catalog";
import { bookId } from "./text";

export function BookContents() {
  return (
    <details className="book-index">
      <summary>
        Sommaire du roman <small>{contents.length} chapitres</small>
      </summary>
      <ol>
        {contents.map((c) => (
          <li key={c.number}>
            <Link href={"/libre/" + bookId + "?chapitre=" + c.number}>{c.title}</Link>
          </li>
        ))}
      </ol>
    </details>
  );
}
export function BookCredits() {
  return (
    <details className="book-index book-credits">
      <summary>Édition et droits du texte</summary>
      <p>
        {bookInfo.rights.replace(" (https://creativecommons.org/licenses/by-sa/4.0/deed.fr)", "")}
        La copie de frappe adapte les ligatures, les espaces et la ponctuation au clavier AZERTY.
      </p>
      <p>
        <a href={bookInfo.sourceUrl}>{bookInfo.sourceTitle}</a> ·{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr">
          Licence de la transcription et de la copie adaptée
        </a>
      </p>
    </details>
  );
}
