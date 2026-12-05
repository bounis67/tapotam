import { getServerSession } from "next-auth";
import { GameRoom } from "@/features/play/game-room";
import { riverKeys } from "@/features/play/river-rules";
import { findLesson } from "@/features/learn/curriculum";
import { readStream } from "@/features/learn/stream";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import styles from "@/features/play/river.module.css";

export const metadata = { title: "Les jeux de frappe" };

export default async function GamePage() {
  const userId = (await getServerSession(authOptions))?.user?.id;
  const [learned, started] = userId
    ? await Promise.all([
        db.lessonProgress.findMany({
          where: { userId, learnedAt: { not: null } },
          select: { lessonId: true },
        }),
        db.lessonAttempt.findMany({
          where: {
            userId,
            kind: "initial",
            finishedAt: null,
            OR: [{ typedCount: { gt: 0 } }, { completedSeries: { gt: 0 } }],
          },
          select: {
            firstLine: true,
            secondLine: true,
            thirdLine: true,
            typedCount: true,
            completedSeries: true,
            checkpoint: true,
            typingErrors: true,
          },
        }),
      ])
    : [[], []];
  const practiced = learned.map(({ lessonId }) => findLesson(lessonId)?.keys ?? "");
  for (const attempt of started) {
    const { text, position } = readStream(attempt);
    practiced.push(text.slice(0, position));
  }
  return (
    <main id="contenu" className={`shell ${styles.page}`}>
      <header className={styles.heading}>
        <p className="eyebrow">Jeux de frappe</p>
        <h1>
          La traversée<span>.</span>
        </h1>
        <p>Guide Tapotam de pierre en pierre pour cueillir le nénuphar de l’autre rive.</p>
      </header>
      <GameRoom knownKeys={riverKeys(practiced)} collectionOwner={userId ?? "invite"} />
    </main>
  );
}
