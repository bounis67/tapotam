import { ResetRequest } from "@/features/account/account-tools";
import { MailNote } from "@/features/account/mail-note";
export const dynamic = "force-dynamic";
export const metadata = { title: "Mot de passe oublié" };
export default function ForgotPage() {
  return (
    <main id="contenu" className="shell account-page">
      <section className="work-panel">
        <h1>Mot de passe oublié ?</h1>
        <p className="lede">Demande un lien personnel pour retrouver ton compte et tes leçons.</p>
        <ResetRequest />
        <MailNote />
      </section>
    </main>
  );
}
