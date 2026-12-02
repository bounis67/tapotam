"use client";
import Link from "next/link";
import { SessionProvider, useSession } from "next-auth/react";
import { UserRound } from "lucide-react";
function SessionControl() {
  const { data } = useSession();
  return (
    <Link className="nav-account" href={data?.user?.id ? "/compte" : "/connexion"}>
      <UserRound size={15} aria-hidden="true" />
      {data?.user?.id ? "Mon compte" : "Connexion"}
    </Link>
  );
}
export function AccountNav() {
  return (
    <SessionProvider>
      <SessionControl />
    </SessionProvider>
  );
}
