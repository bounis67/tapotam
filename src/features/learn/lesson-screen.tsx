import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { course, findLesson } from "./curriculum";
import { unlocked } from "./schedule";
import { LessonPlayer } from "./lesson-player";
import type { Track } from "./actions";

export async function LessonScreen({ slug, track }: { slug: string; track: Track }) {
  const lesson = findLesson(slug);
  if (!lesson) notFound();
  const base = track === "learn" ? "/apprendre" : "/reviser";
  const userId = await requireUser(base + "/" + slug);
  const states = await db.lessonProgress.findMany({ where: { userId } });
  if (track === "review" && !states.some((s) => s.lessonId === slug && s.learnedAt)) redirect("/reviser");
  if (
    track === "learn" &&
    !unlocked(
      course.map((l) => l.id),
      slug,
      states,
    )
  ) {
    const open = await db.lessonAttempt.findFirst({
      where: { userId, lessonId: slug, kind: "initial", finishedAt: null, replacedBy: null },
      select: { id: true },
    });
    if (!open) redirect("/apprendre");
  }
  return (
    <main className="shell passage-page" id="contenu">
      <Link className="back-link" href={base}>
        {track === "learn" ? "Mon parcours" : "Mes révisions"}
      </Link>
      <LessonPlayer
        key={[userId, track, slug].join(":")}
        lesson={lesson}
        number={course.indexOf(lesson) + 1}
        track={track}
      />
    </main>
  );
}
