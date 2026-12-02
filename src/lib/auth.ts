import { getServerSession, type NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { redirect } from "next/navigation";
import { db } from "./db";
import { normalizeEmail, verifyPassword } from "@/features/account/password";
import { allowAuthAttempt } from "@/features/account/limits";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/connexion" },
  providers: [
    Credentials({
      name: "Tapotam",
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        const email = normalizeEmail(credentials?.email);
        const password = credentials?.password;
        if (!email || typeof password !== "string" || !password.length || password.length > 128) return null;
        if (!(await allowAuthAttempt("signin", email))) return null;
        const user = await db.user.findUnique({ where: { email } });
        if (!(await verifyPassword(password, user?.passwordHash)) || !user) return null;
        return { id: user.id, email: user.email, sessionVersion: user.sessionVersion };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accountVersion = user.sessionVersion ?? 0;
        return token;
      }
      const current =
        token.sub &&
        (await db.user.findUnique({ where: { id: token.sub }, select: { sessionVersion: true } }));
      if (!current || (token.accountVersion ?? 0) !== current.sessionVersion)
        throw new Error("Session Tapotam expirée");
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
};

export async function requireUser(returnTo = "/apprendre") {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/connexion?retour=" + encodeURIComponent(returnTo));
  return session.user.id;
}
