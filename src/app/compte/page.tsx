import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { SecurityForm, SignOutButton, VerifyAddress } from "@/features/account/account-tools";
import { MailNote } from "@/features/account/mail-note";

export const metadata = { title: "Mon compte" };
export default async function AccountPage() {
  const id = await requireUser("/compte");
  const user = await db.user.findUnique({ where: { id }, select: { email: true, emailVerifiedAt: true } });
  if (!user) notFound();
  return (
    <main className="shell profile-page" id="contenu">
      <header className="editorial-heading">
        <p className="eyebrow">Espace personnel</p>
        <h1>Mon compte.</h1>
      </header>
      <div className="profile-grid">
        <section className="profile-summary">
          <h2>Mon adresse</h2>
          <p className="account-address">{user.email}</p>
          <VerifyAddress verified={!!user.emailVerifiedAt} />
          <Link href="/apprendre" className="button secondary-key">
            Mon parcours
          </Link>
          <SignOutButton />
          <MailNote />
        </section>
        <section className="profile-settings">
          <h2>Accès et sécurité</h2>
          <SecurityForm op="password" />
          <SecurityForm op="email" />
          <SecurityForm op="delete" />
        </section>
      </div>
    </main>
  );
}
