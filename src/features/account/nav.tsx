"use client";

import Link from "next/link";
import { SessionProvider, signOut, useSession } from "next-auth/react";

function SessionControl() {
  const { status } = useSession();
  return status === "authenticated"
    ? <button className="nav-account" type="button" onClick={() => void signOut({ callbackUrl: "/" })}>Déconnexion</button>
    : <Link className="nav-account" href="/connexion">Connexion</Link>;
}

export function AccountNav() {
  return <SessionProvider><SessionControl /></SessionProvider>;
}
