import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { course, findLesson } from "@/features/learn/curriculum";
import { dateLabel, isDue, nextLesson, passMark, reviewDays, unlocked } from "@/features/learn/schedule";

export const metadata = { title: "Apprendre" };

export default async function PathPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  const states = userId ? await db.lessonProgress.findMany({ where: { userId } }) : [];
  const ids = course.map((item) => item.id);
  const now = new Date();
  const next = nextLesson(ids, states, now);
  const suggested = next && findLesson(next.id);
  const learned = states.filter((s) => s.learnedAt).length;
  const upcoming = states.filter((s) => s.nextReviewAt && !isDue(s, now))
    .sort((a, b) => a.nextReviewAt!.getTime() - b.nextReviewAt!.getTime())[0];
  const href = suggested ? "/apprendre/" + suggested.id : "/libre";
  const firstUrl = userId ? href : "/inscription?retour=" + encodeURIComponent(href);
  return (
    <main id="contenu" className="shell path-page">
      <header className="path-cover">
        <div>
          <p className="eyebrow">{userId ? "Mon parcours" : "Mode Apprendre"}</p>
          <h1>{suggested?.title ?? "Les leçons sont validées."}</h1>
          <p>{!userId ? "Commence avec tes index. Chaque leçon introduit un geste, puis le fait revenir à J+3, J+7 et J+30."
            : next?.reason === "review" ? "Cette leçon revient aujourd’hui pour vérifier le geste dans un nouvel enchaînement."
            : suggested ? "Voici ta prochaine leçon. Réussis les deux séries pour débloquer la suivante."
            : upcoming?.nextReviewAt ? "Ta prochaine révision est prévue le " + dateLabel(upcoming.nextReviewAt) + "." : "Toutes tes leçons et leurs rappels sont terminés."}</p>
          <Link className="button primary" href={firstUrl}>{!userId ? "Créer mon compte et commencer" : next?.reason === "review" ? "Réviser maintenant" : suggested ? "Ouvrir la leçon" : "Passer en mode libre"}</Link>
          {!userId && <Link className="cover-secondary" href="/connexion?retour=/apprendre">J’ai déjà un compte</Link>}
        </div>
        <aside className="path-counter">
          <span>Leçons validées</span><strong>{learned} <small>/ {course.length}</small></strong>
          <progress aria-label="Leçons validées" max={course.length} value={learned} />
          <span>{upcoming?.nextReviewAt ? "Prochain rappel · " + dateLabel(upcoming.nextReviewAt) : "Objectif · " + passMark + " % de précision"}</span>
        </aside>
      </header>
      {Array.from(new Set(course.map((lesson) => lesson.unit))).map((unit) => (
        <section key={unit} className="course-unit">
          <h2>{unit}</h2>
          <ol className="lesson-list">
            {course.filter((lesson) => lesson.unit === unit).map((lesson) => {
              const state = states.find((s) => s.lessonId === lesson.id);
              const available = unlocked(ids, lesson.id, states);
              const position = ids.indexOf(lesson.id) + 1;
              let status = "Après la leçon " + (position - 1);
              if (available) status = state ? "À reprendre" : "Disponible";
              if (state?.learnedAt) status = isDue(state, now) ? "À réviser" : state.nextReviewAt
                ? "Rappel le " + dateLabel(state.nextReviewAt) : "Trois rappels réussis";
              const body = <><span className="lesson-number">{String(position).padStart(2, "0")}</span>
                <span className="lesson-name"><strong>{lesson.title}</strong><small>{state
                  ? state.lastAccuracy + " % de précision" + (state.learnedAt ? " · " + state.reviewCount + "/" + reviewDays.length + " rappels" : "")
                  : "Touches · " + lesson.keys.toLocaleUpperCase("fr")}</small></span>
                <span className="lesson-tag">{status}</span></>;
              const path = "/apprendre/" + lesson.id;
              return <li key={lesson.id}>{available ?
                <Link className="lesson-row" href={userId ? path : "/inscription?retour=" + encodeURIComponent(path)}>{body}</Link> :
                <div className="lesson-row locked">{body}</div>}</li>;
            })}
          </ol>
        </section>
      ))}
    </main>
  );
}
