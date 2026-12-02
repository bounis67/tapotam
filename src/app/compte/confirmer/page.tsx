import { TokenForm } from "@/features/account/account-tools";
export const metadata = {
  title: "Confirmer mon adresse",
  robots: { index: false },
  referrer: "no-referrer" as const,
};
export default function ConfirmPage() {
  return (
    <main id="contenu" className="shell account-page">
      <section className="work-panel">
        <h1>Confirmer mon adresse.</h1>
        <p className="lede">Saisis ton mot de passe pour associer cette boîte e-mail à ton compte.</p>
        <TokenForm reset={false} />
      </section>
    </main>
  );
}
