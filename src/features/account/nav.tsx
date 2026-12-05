"use client";
import Link from "next/link";
import { SessionProvider, useSession } from "next-auth/react";
import type { Session } from "next-auth";
import { UserRound } from "lucide-react";

function SessionControl() {
  const { data } = useSession();
  if (data?.user?.id)
    return (
      <Link className="nav-account" href="/compte">
        <UserRound size={15} aria-hidden="true" /> Mon compte
      </Link>
    );
  return (
    <>
      <Link className="signup-link" href="/inscription">
        Inscription
      </Link>
      <Link className="nav-account" href="/connexion">
        Connexion
      </Link>
    </>
  );
}
export function AccountNav({ session }: { session: Session | null }) {
  return (
    <nav className="account-navigation" aria-label="Compte">
      <SessionProvider session={session}>
        <SessionControl />
      </SessionProvider>
    </nav>
  );
}
