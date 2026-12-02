import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { course, findLesson } from "@/features/learn/curriculum";
import { unlocked } from "@/features/learn/schedule";
import { LessonPlayer } from "@/features/learn/lesson-player";

export async function generateMetadata({ params }: PageProps<"/apprendre/[lecon]">) {
  return { title: findLesson((await params).lecon)?.title ?? "Leçon" };
}

export default async function LearnLessonPage({ params }: PageProps<"/apprendre/[lecon]">) {
  const { lecon } = await params;
  const lesson = findLesson(lecon);
  if (!lesson) notFound();
  const userId = await requireUser("/apprendre/" + lecon);
  const [states, open] = await Promise.all([
    db.lessonProgress.findMany({ where: { userId } }),
    db.lessonAttempt.findFirst({
      where: { userId, lessonId: lecon, finishedAt: null },
      orderBy: [{ completedSeries: "desc" }, { startedAt: "desc" }],
      select: { completedSeries: true },
    }),
  ]);
  if (
    !open &&
    !unlocked(
      course.map((item) => item.id),
      lesson.id,
      states,
    )
  )
    redirect("/apprendre");
  return (
    <main id="contenu" className="shell session-page learning-page">
      <Link href="/apprendre" className="back-link">
        Mon parcours
      </Link>
      <LessonPlayer
        key={lesson.id}
        lesson={lesson}
        number={course.indexOf(lesson) + 1}
        resume={open?.completedSeries ?? 0}
      />
    </main>
  );
}
