import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { canonicalizeLocalAccount } from "@/lib/local-account-origin";
import { AccountForm } from "./form";
import { Bookmark, CalendarDays, Keyboard } from "lucide-react";

export async function AccountScreen({ signup, target }: { signup: boolean; target: unknown }) {
  const path =
    typeof target === "string" &&
    /^(?:\/(?:apprendre|reviser|libre)(?:\/[a-z0-9-]+)?|\/libre\/le-tour-du-monde\?marque=[0-9]{1,7}|\/compte)$/u.test(
      target,
    )
      ? target
      : "/apprendre";
  if ((await getServerSession(authOptions))?.user?.id) redirect(path);
  await canonicalizeLocalAccount(
    (signup ? "/inscription" : "/connexion") + "?retour=" + encodeURIComponent(path),
  );
  return (
    <main id="contenu" className="shell account-entry">
      <section className="work-panel">
        <p className="eyebrow">Mon parcours</p>
        <h1>{signup ? "Créer mon compte." : "Me connecter."}</h1>
        <p className="lede">
          {signup
            ? "Retrouve tes leçons et tes révisions d’une séance à l’autre."
            : "Reprends ta leçon et retrouve les gestes à réviser."}
        </p>
        <AccountForm signup={signup} returnTo={path} />
      </section>
      <aside className="account-companion">
        <div className="companion-keys" aria-hidden="true">
          <kbd>F</kbd>
          <kbd>J</kbd>
        </div>
        <h2>Ton carnet de frappe.</h2>
        <p>Ton compte conserve les gestes travaillés et les prochaines étapes du parcours.</p>
        <ul>
          <li>
            <Keyboard size={17} />
            Les leçons et leurs bilans de précision
          </li>
          <li>
            <Bookmark size={17} />
            Ta position dans la leçon
          </li>
          <li>
            <CalendarDays size={17} />
            Les rappels à J+3, J+7 et J+30
          </li>
        </ul>
      </aside>
    </main>
  );
}
