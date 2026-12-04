import { findLesson } from "@/features/learn/curriculum";
import { LessonScreen } from "@/features/learn/lesson-screen";
export async function generateMetadata({ params }: PageProps<"/reviser/[lecon]">) {
  return { title: "Révision · " + (findLesson((await params).lecon)?.title ?? "Leçon") };
}
export default async function Page({ params }: PageProps<"/reviser/[lecon]">) {
  return <LessonScreen slug={(await params).lecon} track="review" />;
}
