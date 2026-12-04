import Link from "next/link";
import { BookOpen, CalendarDays } from "lucide-react";
export function TrackNav({ review = false, due = 0 }: { review?: boolean; due?: number }) {
  return (
    <nav className="track-nav" aria-label="Choisir une phase">
      <Link href="/apprendre" aria-current={!review ? "page" : undefined}>
        <BookOpen size={16} />
        Apprentissage
      </Link>
      <Link href="/reviser" aria-current={review ? "page" : undefined}>
        <CalendarDays size={16} />
        Révisions{due > 0 && <b aria-label={due + " à faire"}>{due}</b>}
      </Link>
    </nav>
  );
}
