import { findLesson } from "@/features/learn/curriculum";
import { LessonScreen } from "@/features/learn/lesson-screen";
export async function generateMetadata({ params }: PageProps<"/apprendre/[lecon]">) {
  return { title: findLesson((await params).lecon)?.title ?? "Leçon" };
}
export default async function Page({ params }: PageProps<"/apprendre/[lecon]">) {
  return <LessonScreen slug={(await params).lecon} track="learn" />;
}
