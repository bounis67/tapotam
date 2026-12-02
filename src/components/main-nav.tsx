"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountNav } from "@/features/account/nav";
export function MainNav() {
  const path = usePathname();
  return (
    <nav aria-label="Navigation principale">
      {[
        ["/apprendre", "Apprendre"],
        ["/libre", "Libre"],
        ["/jouer", "Jouer"],
        ["/da", "DA"],
      ].map(([url, label]) => (
        <Link
          key={url}
          href={url}
          aria-current={path === url || path.startsWith(url + "/") ? "page" : undefined}
          title={url === "/da" ? "Direction artistique" : undefined}
        >
          {label}
        </Link>
      ))}
      <AccountNav />
    </nav>
  );
}
