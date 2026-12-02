import { notFound } from "next/navigation";
import { isMode, lessons, modes } from "@/features/practice/lessons";
import { PracticeRoute } from "@/features/practice/session";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...modes, "revision"].map((mode) => ({ mode }));
}

export async function generateMetadata({ params }: PageProps<"/seance/[mode]">) {
  const { mode } = await params;
  return { title: isMode(mode) ? lessons[mode].label : "Révision ciblée" };
}

export default async function SessionPage({ params }: PageProps<"/seance/[mode]">) {
  const { mode } = await params;
  if (!isMode(mode) && mode !== "revision") notFound();
  return (
    <main id="contenu" className="shell session-page">
      <PracticeRoute key={mode} route={mode} />
    </main>
  );
}
