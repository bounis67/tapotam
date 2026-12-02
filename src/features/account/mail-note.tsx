import { isLocalMailbox } from "@/lib/delivery.mjs";
export function MailNote() {
  return isLocalMailbox() ? (
    <p className="local-mail-note">
      Aperçu local · Les courriels sont déposés sur cette machine. Depuis le projet,{" "}
      <code>npm run mail:local</code> affiche les liens reçus.
    </p>
  ) : null;
}
