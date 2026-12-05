import Link from "next/link";
import { getServerSession } from "next-auth";
import { ArrowRight } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { canonicalizeLocalAccount } from "@/lib/local-account-origin";
import { db } from "@/lib/db";
import { course, findLesson } from "@/features/learn/curriculum";
import { isDue, dateLabel, reviewDays, passMark } from "@/features/learn/schedule";
import { TrackNav } from "@/features/learn/track-nav";

export const metadata = { title: "Mes révisions" };
export default async function Reviews() {
  const userId = (await getServerSession(authOptions))?.user?.id;
  if (!userId) await canonicalizeLocalAccount("/reviser");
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
    <main className="shell review-page review-work" id="contenu">
      <TrackNav review due={due.length} />
      <header className="recall-spread">
        <div>
          <p className="work-kicker">Le carnet de rappel</p>
          <h1>Mes révisions.</h1>
          <p>
            {due[0]
              ? "Aujourd’hui, retrouve « " +
                findLesson(due[0].lessonId)!.title +
                " » de mémoire sur une nouvelle suite."
              : later[0]?.nextReviewAt
                ? "Ton prochain rappel, « " +
                  findLesson(later[0].lessonId)!.title +
                  " », est prévu le " +
                  dateLabel(later[0].nextReviewAt) +
                  "."
                : known.length
                  ? "Tous tes rappels sont terminés. Choisis un geste pour le refaire quand tu en as envie."
                  : "Après ta première leçon, tu retrouveras ici le même geste dans une suite différente. Le premier rappel arrive trois jours plus tard."}
          </p>
          {due[0] ? (
            <Link className="button primary" href={"/reviser/" + due[0].lessonId}>
              Commencer la révision <ArrowRight size={16} />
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
        <div className="recall-timing">
          <h2>Quand revient un geste ?</h2>
          <ol>
            {reviewDays.map((days, i) => (
              <li key={days}>
                <strong>J+{days}</strong>
                <span>Rappel {i + 1}</span>
              </li>
            ))}
          </ol>
          <p>
            À {passMark} % de précision, le prochain rappel se programme. Tu peux continuer les leçons entre
            deux rappels.
          </p>
        </div>
      </header>
      {known.length > 0 &&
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
        })}
    </main>
  );
}
