import Link from "next/link";
import { getServerSession } from "next-auth";
import { BookOpen, CalendarDays, Check, ChevronDown, History, LockKeyhole, Play } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { chapters, course, findLesson } from "@/features/learn/curriculum";
import { dateLabel, isDue, nextLearningLesson, unlocked } from "@/features/learn/schedule";
import { TrackNav } from "@/features/learn/track-nav";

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
          select: { id: true, kind: true, lessonId: true, accuracy: true, finishedAt: true },
        }),
        db.lessonAttempt.findMany({
          where: { userId, kind: "initial", finishedAt: null },
          select: { lessonId: true, typedCount: true, completedSeries: true },
        }),
        db.user.findUnique({ where: { id: userId }, select: { emailVerifiedAt: true } }),
      ])
    : [[], [], [], null];
  const ids = course.map((l) => l.id);
  const next = nextLearningLesson(ids, states);
  const suggested = next ? findLesson(next) : null;
  const learned = new Set(states.filter((s) => s.learnedAt).map((s) => s.lessonId));
  const due = states.filter((s) => isDue(s, new Date())).length;
  const started = new Set(
    pending.filter((p) => (p.typedCount ?? 0) > 0 || p.completedSeries > 0).map((p) => p.lessonId),
  );
  const path = next ? "/apprendre/" + next : "/reviser";
  return (
    <main className="shell path-page" id="contenu">
      <TrackNav due={due} />
      <header className="path-cover">
        <div>
          <p className="eyebrow">
            {userId && next ? "Apprentissage · Leçon " + (ids.indexOf(next) + 1) : "Parcours d’apprentissage"}
          </p>
          <h1>{userId ? (suggested?.title ?? "Parcours terminé.") : "Apprendre à dix doigts."}</h1>
          <p>
            {!userId
              ? "Apprends un geste à la fois sur un clavier AZERTY. Tu commences par F et J, puis tu ajoutes D et K aux touches connues."
              : suggested
                ? started.has(suggested.id)
                  ? "Reprends la frappe à ta dernière position enregistrée."
                  : suggested.goal
                : "Tu as terminé toutes les leçons. Ton calendrier de révision t’attend."}
          </p>
          <Link
            href={userId ? path : "/inscription?retour=" + encodeURIComponent(path)}
            className="button primary"
          >
            {!userId
              ? "Commencer le parcours"
              : !next
                ? "Voir mes révisions"
                : started.has(next)
                  ? "Reprendre la leçon"
                  : "Ouvrir la leçon"}
          </Link>
          {!userId && (
            <Link className="cover-secondary" href="/connexion?retour=/apprendre">
              J’ai déjà un compte
            </Link>
          )}
        </div>
        <aside className="path-counter">
          <span>
            <BookOpen size={16} />
            Leçons terminées
          </span>
          <strong>
            {learned.size} <small>/ {course.length}</small>
          </strong>
          <progress aria-label="Leçons terminées" max={course.length} value={learned.size} />
          <span>Un passage ouvre la leçon suivante.</span>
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
                      {group.filter((l) => learned.has(l.id)).length} / {group.length} terminées
                    </small>
                  </span>
                  <ChevronDown size={18} />
                </summary>
                <p className="chapter-description">{chapter.description}</p>
                <ol className="lesson-list">
                  {group.map((l) => {
                    const complete = learned.has(l.id);
                    const available = started.has(l.id) || unlocked(ids, l.id, states);
                    const target = (complete ? "/reviser/" : "/apprendre/") + l.id;
                    const body = (
                      <>
                        <span className="row-icon">
                          {complete ? <Check /> : available ? <Play /> : <LockKeyhole />}
                        </span>
                        <span className="lesson-name">
                          <strong>{l.title}</strong>
                          <small>
                            {complete
                              ? "Terminée · Revoir le geste"
                              : started.has(l.id)
                                ? "En cours · Reprendre"
                                : l.goal}
                          </small>
                        </span>
                      </>
                    );
                    return (
                      <li key={l.id}>
                        {available ? (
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
            <p>
              {due
                ? due + " rappel" + (due > 1 ? "s sont prêts." : " est prêt.")
                : "Les gestes déjà appris reviennent dans ton calendrier."}
            </p>
            <Link className="review-shortcut" href="/reviser">
              Voir les révisions
            </Link>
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
                      {a.kind === "initial" ? "Apprentissage" : "Révision"} · {dateLabel(a.finishedAt!)} ·{" "}
                      {a.accuracy} %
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
