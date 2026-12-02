import { TokenForm } from "@/features/account/account-tools";
export const metadata = {
  title: "Nouveau mot de passe",
  robots: { index: false },
  referrer: "no-referrer" as const,
};
export default function NewPasswordPage() {
  return (
    <main id="contenu" className="shell account-page">
      <section className="work-panel">
        <h1>Nouveau mot de passe.</h1>
        <p className="lede">Choisis une nouvelle phrase secrète pour sécuriser ton accès.</p>
        <TokenForm reset />
      </section>
    </main>
  );
}
