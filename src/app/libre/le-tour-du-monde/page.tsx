import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { BookReader } from "@/features/reading/book-reader";
import { BookContents, BookCredits } from "@/features/reading/book-notes";
import { bookInfo, contents, episodeAt } from "@/features/reading/catalog";
import { bookId } from "@/features/reading/text";
import "../reading.css";

export const metadata = { title: bookInfo.title };
export default async function ReaderPage({ searchParams }: PageProps<"/libre/le-tour-du-monde">) {
  const account = (await getServerSession(authOptions))?.user?.id ?? null;
  const mark = account
    ? await db.bookBookmark.findUnique({ where: { userId_bookId: { userId: account, bookId } } })
    : null;
  const query = await searchParams;
  const number = Number(query.chapitre);
  const chosen = contents.find((c) => c.number === number);
  const saved = mark?.position ?? 0;
  return (
    <main id="contenu" className="shell reader-page">
      <BookReader
        key={(account ?? "guest") + ":" + (chosen?.number ?? "bookmark")}
        initial={episodeAt(chosen?.start ?? saved, "court")}
        saved={saved}
        account={account}
        offered={Number(query.marque) || 0}
        exploring={!!chosen}
      />
      <BookContents />
      <BookCredits />
    </main>
  );
}
