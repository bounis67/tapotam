"use client";

import Link from "next/link";
import { useActionState, useId, useSyncExternalStore, useState } from "react";
import { signOut } from "next-auth/react";
import { manageAccount, redeemLink, requestReset, resendVerification } from "./manage";

type Answer = { ok: boolean; message: string; reconnect?: boolean };
async function safely(operation: () => Promise<Answer>) {
  try {
    return await operation();
  } catch {
    return { ok: false, message: "Le service est momentanément indisponible. Réessaie." };
  }
}
function Notice({ answer }: { answer: Answer | null }) {
  return answer ? (
    <p className={answer.ok ? "notice-good" : "form-error"} role={answer.ok ? "status" : "alert"}>
      {answer.message}
    </p>
  ) : null;
}
export function SignOutButton() {
  return (
    <button type="button" className="text-button" onClick={() => void signOut({ callbackUrl: "/" })}>
      Déconnexion
    </button>
  );
}
export function VerifyAddress({ verified }: { verified: boolean }) {
  const [answer, action, pending] = useActionState<Answer | null, FormData>(
    () => safely(resendVerification),
    null,
  );
  return verified ? (
    <p className="verified-chip">Adresse vérifiée</p>
  ) : (
    <form action={action} className="mail-status">
      <p>Confirme ton adresse depuis le courriel de bienvenue.</p>
      <button className="text-button" disabled={pending}>
        {pending ? "Envoi…" : "Renvoyer le lien"}
      </button>
      <Notice answer={answer} />
    </form>
  );
}

const operations = {
  password: {
    title: "Changer mon mot de passe",
    label: "Nouveau mot de passe",
    button: "Enregistrer le mot de passe",
  },
  email: {
    title: "Changer mon adresse e-mail",
    label: "Nouvelle adresse e-mail",
    button: "Envoyer la confirmation",
  },
  delete: {
    title: "Supprimer mon compte",
    label: "Adresse actuelle à recopier",
    button: "Supprimer définitivement mon compte",
  },
} as const;

export function SecurityForm({ op }: { op: keyof typeof operations }) {
  const spec = operations[op];
  const id = useId();
  const [answer, action, pending] = useActionState<Answer | null, FormData>(async (_, data) => {
    const current = String(data.get("current") ?? "");
    const value = String(data.get("value") ?? "");
    if (op === "password" && value !== data.get("confirm"))
      return { ok: false, message: "Les deux nouveaux mots de passe diffèrent." };
    return safely(() => manageAccount(op, current, value));
  }, null);
  return (
    <details className="settings-item">
      <summary>{spec.title}</summary>
      {answer?.reconnect ? (
        <div className="settings-body">
          <Notice answer={answer} />
          <a href={op === "delete" ? "/" : "/connexion"} className="button secondary-key">
            {op === "delete" ? "Retour à l’accueil" : "Me reconnecter"}
          </a>
        </div>
      ) : (
        <form action={action} className="account-form settings-body">
          {op === "delete" && (
            <p>Cette action efface définitivement tes leçons, tes bilans et tes révisions.</p>
          )}
          <label htmlFor={id + "-current"}>Mot de passe actuel</label>
          <input
            id={id + "-current"}
            name="current"
            type="password"
            autoComplete="current-password"
            maxLength={128}
            required
          />
          <label htmlFor={id + "-value"}>{spec.label}</label>
          <input
            id={id + "-value"}
            name="value"
            type={op === "password" ? "password" : "email"}
            autoComplete={op === "password" ? "new-password" : "email"}
            minLength={op === "password" ? 12 : 1}
            maxLength={op === "password" ? 128 : 254}
            required
          />
          {op === "password" && (
            <>
              <p className="form-note">12 caractères minimum. Tu devras ensuite te reconnecter.</p>
              <label htmlFor={id + "-confirm"}>Confirmer le nouveau mot de passe</label>
              <input
                id={id + "-confirm"}
                name="confirm"
                type="password"
                autoComplete="new-password"
                required
              />
            </>
          )}
          <Notice answer={answer} />
          <button
            className={"button " + (op === "delete" ? "danger-key" : "secondary-key")}
            disabled={pending}
          >
            {pending ? "Un instant…" : spec.button}
          </button>
        </form>
      )}
    </details>
  );
}

export function ResetRequest() {
  const [answer, action, pending] = useActionState<Answer | null, FormData>(
    (_, data) => safely(() => requestReset(String(data.get("email") ?? ""))),
    null,
  );
  return (
    <form className="account-form" action={action}>
      <label htmlFor="reset-email">Adresse e-mail</label>
      <input id="reset-email" name="email" type="email" autoComplete="email" maxLength={254} required />
      <Notice answer={answer} />
      <button className="button primary" disabled={pending}>
        {pending ? "Envoi…" : "Demander un lien"}
      </button>
      <Link href="/connexion" className="account-alternate">
        Retour à la connexion
      </Link>
    </form>
  );
}

const listen = (change: () => void) => {
  window.addEventListener("hashchange", change);
  return () => window.removeEventListener("hashchange", change);
};
const fragment = () => new URLSearchParams(location.hash.slice(1)).get("jeton") ?? "";
const serverFragment = (): undefined => undefined;

export function TokenForm({ reset }: { reset: boolean }) {
  const token = useSyncExternalStore<string | undefined>(listen, fragment, serverFragment);
  const [visible, setVisible] = useState(false);
  const [answer, action, pending] = useActionState<Answer | null, FormData>(async (_, data) => {
    const password = String(data.get("password") ?? "");
    if (reset && password !== data.get("confirm"))
      return { ok: false, message: "Les deux mots de passe diffèrent." };
    return safely(() => redeemLink(reset ? "reset" : "confirm", token ?? "", password));
  }, null);
  if (token === undefined) return <p role="status">Lecture du lien…</p>;
  if (!token)
    return (
      <p className="form-note">
        Ouvre le lien complet reçu par e-mail.{" "}
        <Link href={reset ? "/mot-de-passe/oublie" : "/compte"}>Demander un nouveau lien</Link>
      </p>
    );
  if (answer?.ok)
    return (
      <div className="account-form">
        <Notice answer={answer} />
        <a href={answer.reconnect ? "/connexion" : "/compte"} className="button primary">
          {answer.reconnect ? "Me connecter" : "Ouvrir mon compte"}
        </a>
      </div>
    );
  return (
    <form className="account-form" action={action}>
      <label htmlFor="link-password">{reset ? "Nouveau mot de passe" : "Mot de passe de ton compte"}</label>
      <input
        id="link-password"
        name="password"
        type={visible ? "text" : "password"}
        autoComplete={reset ? "new-password" : "current-password"}
        minLength={reset ? 12 : 1}
        maxLength={128}
        required
      />
      {reset && (
        <>
          <p className="form-note">12 caractères minimum.</p>
          <label htmlFor="confirm-link-password">Confirmer le mot de passe</label>
          <input
            id="confirm-link-password"
            name="confirm"
            type={visible ? "text" : "password"}
            autoComplete="new-password"
            required
          />
        </>
      )}
      <button
        type="button"
        className="password-view"
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
      >
        {visible ? "Masquer la saisie" : "Afficher la saisie"}
      </button>
      <Notice answer={answer} />
      <button disabled={pending} className="button primary">
        {pending ? "Validation…" : reset ? "Réinitialiser mon mot de passe" : "Confirmer mon adresse"}
      </button>
      {answer && !answer.ok && (
        <Link className="account-alternate" href={reset ? "/mot-de-passe/oublie" : "/compte"}>
          Demander un autre lien
        </Link>
      )}
    </form>
  );
}
