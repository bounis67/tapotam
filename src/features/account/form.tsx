"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { Input } from "@/components/ui/input";
import { registerAccount } from "./actions";

const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export function AccountForm({ signup, returnTo }: { signup: boolean; returnTo: string }) {
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "");
    const password = String(data.get("password") ?? "");
    if (signup && password !== data.get("confirmPassword")) {
      setMessage("Les deux mots de passe diffèrent.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      if (signup) {
        const error = await registerAccount(email, password);
        if (error) {
          setMessage(error);
          return;
        }
      }
      const result = await signIn("credentials", { email, password, redirect: false, callbackUrl: returnTo });
      if (!result?.ok || result.error) {
        setMessage("Connexion impossible. Vérifie tes identifiants ou réessaie un peu plus tard.");
        return;
      }
      window.location.assign(returnTo);
    } catch {
      setMessage("Connexion au serveur interrompue. Réessaie dans un instant.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form method="post" className="account-form" onSubmit={submit}>
      <label htmlFor="account-email">Adresse e-mail</label>
      <Input id="account-email" name="email" type="email" autoComplete="email" maxLength={254} required />
      <label htmlFor="account-password">Mot de passe</label>
      <Input
        id="account-password"
        name="password"
        type={visible ? "text" : "password"}
        autoComplete={signup ? "new-password" : "current-password"}
        minLength={signup ? 12 : 1}
        maxLength={128}
        required
        aria-describedby={signup ? "password-hint" : undefined}
      />
      {signup && (
        <p className="form-note" id="password-hint">
          12 caractères minimum.
        </p>
      )}
      {signup && (
        <>
          <label htmlFor="account-confirm">Confirmer le mot de passe</label>
          <Input
            id="account-confirm"
            name="confirmPassword"
            type={visible ? "text" : "password"}
            autoComplete="new-password"
            maxLength={128}
            required
          />
        </>
      )}
      <button
        className="password-view"
        type="button"
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
      >
        {visible ? "Masquer la saisie" : "Afficher la saisie"}
      </button>
      {!signup && (
        <Link className="forgot-link" href="/mot-de-passe/oublie">
          Mot de passe oublié ?
        </Link>
      )}
      {message && (
        <p className="form-error" role="alert">
          {message}
        </p>
      )}
      <button type="submit" className="button primary" disabled={!ready || busy}>
        {busy ? "Un instant…" : signup ? "Créer mon compte" : "Me connecter"}
      </button>
      <p className="account-alternate">
        {signup ? "Déjà un compte ? " : "Première visite ? "}
        <Link href={(signup ? "/connexion" : "/inscription") + "?retour=" + encodeURIComponent(returnTo)}>
          {signup ? "Me connecter" : "Créer mon compte"}
        </Link>
      </p>
    </form>
  );
}
