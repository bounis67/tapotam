import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { AccountForm } from "./form";

export async function AccountScreen({ signup, target }: { signup: boolean; target: unknown }) {
  const path = typeof target === "string" && /^\/apprendre(?:\/[a-z0-9-]+)?$/u.test(target) ? target : "/apprendre";
  if ((await getServerSession(authOptions))?.user?.id) redirect(path);
  return (
    <main id="contenu" className="shell account-page">
      <section className="work-panel">
        <p className="eyebrow">Mon parcours</p>
        <h1>{signup ? "Créer mon compte." : "Me connecter."}</h1>
        <p className="lede">{signup ? "Retrouve tes leçons et tes révisions d’une séance à l’autre." : "Reprends ta leçon et retrouve les gestes à réviser."}</p>
        <AccountForm signup={signup} returnTo={path} />
      </section>
    </main>
  );
}
