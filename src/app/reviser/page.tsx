import Link from "next/link";
import { getServerSession } from "next-auth";
import { CalendarDays } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { course, findLesson } from "@/features/learn/curriculum";
import { isDue, dateLabel, reviewDays, passMark } from "@/features/learn/schedule";
import { TrackNav } from "@/features/learn/track-nav";

export const metadata = { title: "Mes révisions" };
export default async function Reviews() {
  const userId = (await getServerSession(authOptions))?.user?.id;
  const states = userId
    ? await db.lessonProgress.findMany({
        where: { userId, learnedAt: { not: null } },
        orderBy: { nextReviewAt: "asc" },
      })
    : [];
  const known = states.filter((s) => findLesson(s.lessonId));
  const now = new Date();
  const due = known.filter((s) => isDue(s, now));
  const later = known.filter((s) => s.nextReviewAt && !isDue(s, now));
  const finished = known.filter((s) => !s.nextReviewAt);
  return (
    <main className="shell review-page" id="contenu">
      <TrackNav review due={due.length} />
      <header className="review-cover">
        <div>
          <p className="eyebrow">Révisions espacées</p>
          <h1>Mes révisions.</h1>
          <p>
            Retrouve les gestes déjà appris à J+3, J+7 et J+30. Un rappel réussi à {passMark} % de précision
            programme le suivant.
          </p>
          {due[0] ? (
            <Link className="button primary" href={"/reviser/" + due[0].lessonId}>
              Commencer la révision
            </Link>
          ) : (
            <Link
              className="button secondary-key"
              href={userId ? "/apprendre" : "/connexion?retour=/reviser"}
            >
              {userId ? "Continuer mon apprentissage" : "Me connecter"}
            </Link>
          )}
        </div>
        <aside>
          <CalendarDays />
          <strong>{due.length}</strong>
          <span>rappel{due.length === 1 ? "" : "s"} à faire</span>
        </aside>
      </header>
      {known.length === 0 ? (
        <section className="review-empty">
          <h2>{userId ? "Ton premier rappel viendra après la leçon 1." : "Ton calendrier de révision"}</h2>
          <p>
            Chaque leçon terminée rejoint ce calendrier. Tu peux continuer à découvrir de nouvelles touches
            entre les rappels.
          </p>
          <Link href="/apprendre">Voir les leçons</Link>
        </section>
      ) : (
        [
          { title: "À réviser maintenant", list: due },
          { title: "À venir", list: later },
          { title: "Rappels terminés", list: finished },
        ].map(({ title, list }) => {
          return (
            list.length > 0 && (
              <section className="review-group" key={title}>
                <h2>{title}</h2>
                <ul>
                  {list.map((s) => {
                    const lesson = findLesson(s.lessonId)!;
                    const index = course.indexOf(lesson) + 1;
                    return (
                      <li key={s.lessonId}>
                        <Link href={"/reviser/" + s.lessonId}>
                          <span>
                            <small>
                              Leçon {index} · {s.lastAccuracy} % de précision · {s.reviewCount}/
                              {reviewDays.length} rappels
                            </small>
                            <strong>{lesson.title}</strong>
                          </span>
                          <span className="review-date">
                            {isDue(s, now)
                              ? "Réviser"
                              : s.nextReviewAt
                                ? dateLabel(s.nextReviewAt)
                                : "Revoir"}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )
          );
        })
      )}
    </main>
  );
}
