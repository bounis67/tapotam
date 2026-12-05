import Link from "next/link";
import { getServerSession } from "next-auth";
import { ArrowRight, Check, ChevronDown, ChevronRight, LockKeyhole } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { canonicalizeLocalAccount } from "@/lib/local-account-origin";
import { db } from "@/lib/db";
import { chapters, course, lessonDemo } from "@/features/learn/curriculum";
import { dateLabel, isDue, nextLearningLesson, unlocked } from "@/features/learn/schedule";
import { TrackNav } from "@/features/learn/track-nav";
import { GesturePreview } from "@/features/learn/gesture-preview";

export const metadata = { title: "Apprendre" };
export default async function PathPage() {
  const userId = (await getServerSession(authOptions))?.user?.id;
  if (!userId) await canonicalizeLocalAccount("/apprendre");
  const [states, pending, recent] = userId
    ? await Promise.all([
        db.lessonProgress.findMany({ where: { userId } }),
        db.lessonAttempt.findMany({
          where: { userId, kind: "initial", finishedAt: null, replacedBy: null },
          select: { lessonId: true, typedCount: true, completedSeries: true },
        }),
        db.lessonAttempt.findMany({
          where: { userId, finishedAt: { not: null } },
          orderBy: { finishedAt: "desc" },
          take: 5,
          select: { id: true, lessonId: true, accuracy: true, finishedAt: true },
        }),
      ])
    : [[], [], []];
  const ids = course.map((l) => l.id);
  const next = nextLearningLesson(ids, states);
  const current = course.find((l) => l.id === next) ?? course[0];
  const learned = new Set(states.filter((s) => s.learnedAt).map((s) => s.lessonId));
  const pendingIds = new Set(
    pending.filter((p) => (p.typedCount ?? 0) > 0 || p.completedSeries > 0).map((p) => p.lessonId),
  );
  const due = states.filter((s) => isDue(s, new Date())).length;
  const href = next ? "/apprendre/" + next : "/reviser";
  const signup = "/inscription?retour=" + encodeURIComponent(href);
  return (
    <main className="shell atlas-page" id="contenu">
      <TrackNav due={due} />
      <section className="atlas-spread" aria-labelledby="path-title">
        <div className="atlas-copy">
          <p className="work-kicker">
            {next ? current.unit + " · Leçon " + (ids.indexOf(next) + 1) : "Les révisions"}
          </p>
          <h1 id="path-title">{next ? current.title : "Parcours terminé."}</h1>
          <p className="atlas-lead">
            {!next
              ? "Retrouve les gestes que tu as appris au fil des six chapitres."
              : pendingIds.has(current.id)
                ? "Ta place est gardée. Reprends à la dernière lettre tapée."
                : current === course[0]
                  ? "Trouve les reliefs de F et J sous tes index. Lève les yeux et laisse tes mains retrouver le chemin."
                  : current.gesture}
          </p>
          <div className="atlas-actions">
            <Link className="button primary" href={userId ? href : signup}>
              {userId
                ? !next
                  ? "Voir mes révisions"
                  : pendingIds.has(current.id)
                    ? "Reprendre la leçon"
                    : "Ouvrir la leçon"
                : "Commencer le parcours"}{" "}
              <ArrowRight size={17} />
            </Link>
            {!userId && (
              <Link className="button atlas-account" href={"/connexion?retour=" + encodeURIComponent(href)}>
                Retrouver mon parcours
              </Link>
            )}
          </div>
        </div>
        <GesturePreview demo={lessonDemo(current)} />
      </section>
      <section className="atlas-programme" aria-label="Programme des leçons">
        <header className="atlas-program-head">
          <h2>Le programme</h2>
          <p>
            {learned.size
              ? learned.size + " sur " + course.length + " leçons terminées"
              : chapters.length + " chapitres · " + course.length + " leçons"}
          </p>
        </header>
        {chapters.map((chapter, i) => {
          const group = course.filter((l) => l.unit === chapter.title);
          return (
            <details className="atlas-chapter" key={chapter.title} open={chapter.title === current.unit}>
              <summary>
                <span className="atlas-index">{String(i + 1).padStart(2, "0")}</span>
                <strong>{chapter.title}</strong>
                <span className="atlas-chapter-count">
                  {group.filter((l) => learned.has(l.id)).length} / {group.length}
                </span>
                <ChevronDown size={18} />
              </summary>
              <p className="atlas-chapter-description">{chapter.description}</p>
              <ol>
                {group.map((l) => {
                  const complete = learned.has(l.id);
                  const active = pendingIds.has(l.id) || unlocked(ids, l.id, states);
                  const destination = (complete ? "/reviser/" : "/apprendre/") + l.id;
                  const content = (
                    <>
                      <span className="atlas-notes" aria-hidden="true">
                        {Array.from(new Set(l.keys))
                          .slice(0, 3)
                          .map((k) => (
                            <kbd key={k}>{k.toUpperCase()}</kbd>
                          ))}
                      </span>
                      <span>
                        <strong>{l.title}</strong>
                        <small>{complete ? "Terminée · Revoir le geste" : l.goal}</small>
                      </span>
                      {complete ? (
                        <Check size={18} />
                      ) : active ? (
                        <ChevronRight size={18} />
                      ) : (
                        <LockKeyhole size={14} aria-label="À venir" />
                      )}
                    </>
                  );
                  return (
                    <li key={l.id}>
                      {active ? (
                        <Link className="atlas-lesson" href={userId ? destination : signup}>
                          {content}
                        </Link>
                      ) : (
                        <div className="atlas-lesson locked">{content}</div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </details>
          );
        })}
      </section>
      {recent.length > 0 && (
        <details className="atlas-history">
          <summary>Dernières séances</summary>
          <ul>
            {recent.map((a) => (
              <li key={a.id}>
                {course.find((l) => l.id === a.lessonId)?.title} · {dateLabel(a.finishedAt!)} · {a.accuracy} %
              </li>
            ))}
          </ul>
        </details>
      )}
    </main>
  );
}
