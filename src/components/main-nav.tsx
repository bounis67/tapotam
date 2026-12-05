"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Session } from "next-auth";
import { AccountNav } from "@/features/account/nav";
export function MainNav({ session }: { session: Session | null }) {
  const path = usePathname();
  return (
    <>
      <nav className="mode-navigation" aria-label="Navigation principale">
        {[
          ["/apprendre", "Apprendre"],
          ["/libre", "Libre"],
          ["/jouer", "Jouer"],
          ["/da", "DA"],
        ].map(([url, label]) => (
          <Link
            key={url}
            href={url}
            aria-current={
              path === url ||
              path.startsWith(url + "/") ||
              (url === "/apprendre" && (path === "/reviser" || path.startsWith("/reviser/")))
                ? "page"
                : undefined
            }
            title={url === "/da" ? "Direction artistique" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <AccountNav session={session} />
    </>
  );
}
