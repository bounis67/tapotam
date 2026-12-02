import Link from "next/link";
import { getServerSession } from "next-auth";
import { BookOpen, CalendarDays, Check, ChevronDown, History, LockKeyhole, Play } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { chapters, course, findLesson } from "@/features/learn/curriculum";
import { dateLabel, isDue, nextLesson, passMark, reviewDays, unlocked } from "@/features/learn/schedule";
export const metadata = { title: "Apprendre" };
export default async function PathPage() {
  const userId = (await getServerSession(authOptions))?.user?.id;
  const [states, recent, pending, account] = userId
    ? await Promise.all([
        db.lessonProgress.findMany({ where: { userId } }),
        db.lessonAttempt.findMany({
          where: { userId, finishedAt: { not: null } },
          orderBy: { finishedAt: "desc" },
          take: 5,
          select: { id: true, lessonId: true, accuracy: true, finishedAt: true },
        }),
        db.lessonAttempt.findMany({
          where: { userId, finishedAt: null, completedSeries: { gt: 0 } },
          orderBy: { startedAt: "desc" },
          select: { lessonId: true, completedSeries: true },
        }),
        db.user.findUnique({ where: { id: userId }, select: { emailVerifiedAt: true } }),
      ])
    : [[], [], [], null];
  const today = new Date();
  const ids = course.map((l) => l.id);
  const next = nextLesson(ids, states, today);
  const resume = pending.find((p) => ids.includes(p.lessonId));
  const suggested = findLesson(next?.reason === "review" ? next.id : (resume?.lessonId ?? next?.id ?? ""));
  const learned = states.filter((s) => s.learnedAt).length;
  const due = states.filter((s) => isDue(s, today));
  const upcoming = states
    .filter((s) => s.nextReviewAt && !isDue(s, today))
    .sort((a, b) => a.nextReviewAt!.getTime() - b.nextReviewAt!.getTime());
  const path = suggested ? "/apprendre/" + suggested.id : "/libre";
  const cta = !userId
    ? "Commencer le parcours"
    : next?.reason === "review"
      ? "Réviser maintenant"
      : resume
        ? "Reprendre ma séance"
        : suggested
          ? "Ouvrir la leçon"
          : "Passer en mode libre";
  return (
    <main className="shell path-page" id="contenu">
      <header className="path-cover">
        <div>
          <p className="eyebrow">{userId ? "Mon parcours" : "Mode Apprendre"}</p>
          <h1>{userId ? (suggested?.title ?? "Parcours terminé.") : "Apprendre à dix doigts."}</h1>
          <p>
            {!userId
              ? "Pars des repères F et J et avance jusqu’à l’écriture de textes complets. À chaque étape, le clavier te montre le doigt à utiliser."
              : next?.reason === "review"
                ? "Ce geste revient aujourd’hui dans un nouvel enchaînement."
                : resume
                  ? "Ta dernière série est enregistrée. Reprends là où tu en étais."
                  : suggested
                    ? suggested.goal
                    : upcoming[0]?.nextReviewAt
                      ? "Ton prochain rappel est prévu le " + dateLabel(upcoming[0].nextReviewAt) + "."
                      : "Toutes les leçons et leurs rappels sont validés."}
          </p>
          <Link
            href={userId ? path : "/inscription?retour=" + encodeURIComponent(path)}
            className="button primary"
          >
            {cta}
          </Link>
          {!userId && (
            <Link className="cover-secondary" href="/connexion?retour=/apprendre">
              J’ai déjà un compte
            </Link>
          )}
        </div>
        <aside className="path-counter">
          <span>
            <BookOpen size={16} /> Leçons validées
          </span>
          <strong>
            {learned} <small>/ {course.length}</small>
          </strong>
          <progress aria-label="Leçons validées" max={course.length} value={learned} />
          <span>
            {due.length ? due.length + " révision(s) à faire" : "Objectif · " + passMark + " % de précision"}
          </span>
        </aside>
      </header>
      {account && !account.emailVerifiedAt && (
        <p className="verify-ribbon">
          Ton adresse e-mail reste à confirmer. <Link href="/compte">Ouvrir mon compte</Link>
        </p>
      )}
      <div className="path-layout">
        <section className="syllabus">
          <header className="section-title">
            <h2>Le programme</h2>
            <p>
              {chapters.length} chapitres · {course.length} leçons
            </p>
          </header>
          {chapters.map((chapter, i) => {
            const group = course.filter((l) => l.unit === chapter.title);
            const count = group.filter((l) => states.some((s) => s.lessonId === l.id && s.learnedAt)).length;
            return (
              <details
                className="chapter"
                key={chapter.title}
                open={chapter.title === (suggested?.unit ?? chapters[0].title)}
              >
                <summary>
                  <span className="chapter-index">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <strong>{chapter.title}</strong>
                    <small>
                      {count} / {group.length} validées
                    </small>
                  </span>
                  <ChevronDown size={18} />
                </summary>
                <p className="chapter-description">{chapter.description}</p>
                <ol className="lesson-list">
                  {group.map((l) => {
                    const s = states.find((state) => state.lessonId === l.id);
                    const partial = pending.find((a) => a.lessonId === l.id);
                    const open = !!partial || unlocked(ids, l.id, states);
                    const target = "/apprendre/" + l.id;
                    const body = (
                      <>
                        <span className="row-icon">
                          {s?.learnedAt ? <Check /> : open ? <Play /> : <LockKeyhole />}
                        </span>
                        <span className="lesson-name">
                          <strong>{l.title}</strong>
                          <small>
                            {partial
                              ? "Reprendre à la série " + (partial.completedSeries + 1)
                              : s
                                ? s.lastAccuracy +
                                  " % de précision · " +
                                  s.reviewCount +
                                  "/" +
                                  reviewDays.length +
                                  " rappels"
                                : l.goal}
                          </small>
                        </span>
                      </>
                    );
                    return (
                      <li key={l.id}>
                        {open ? (
                          <Link
                            className="lesson-row"
                            href={userId ? target : "/inscription?retour=" + encodeURIComponent(target)}
                          >
                            {body}
                          </Link>
                        ) : (
                          <div className="lesson-row locked">{body}</div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </details>
            );
          })}
        </section>
        <aside className="study-sidebar">
          <section>
            <CalendarDays />
            <h2>Mes révisions</h2>
            {due.length || upcoming.length ? (
              <ul>
                {[...due, ...upcoming].slice(0, 5).map((s) => (
                  <li key={s.lessonId}>
                    <Link href={"/apprendre/" + s.lessonId}>{findLesson(s.lessonId)?.title}</Link>
                    <small>{isDue(s, today) ? "À faire aujourd’hui" : dateLabel(s.nextReviewAt!)}</small>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Après ta première validation, le geste revient à J+3, J+7 et J+30.</p>
            )}
          </section>
          <section>
            <History />
            <h2>Dernières séances</h2>
            {recent.length ? (
              <ul>
                {recent.map((a) => (
                  <li key={a.id}>
                    <span>{findLesson(a.lessonId)?.title}</span>
                    <small>
                      {dateLabel(a.finishedAt!)} · {a.accuracy} %
                    </small>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Tes bilans apparaîtront ici après ta première leçon.</p>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
