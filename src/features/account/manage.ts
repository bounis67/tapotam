"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import { hashPassword, normalizeEmail, verifyPassword } from "./password";
import { allowAuthAttempt } from "./limits";
import { sendAccountLink, tokenDigest, validToken } from "./tokens";

type Reply = { ok: boolean; message: string; reconnect?: boolean };
const fail = (message: string): Reply => ({ ok: false, message });
const invalidLink = "Ce lien a expiré ou a déjà été utilisé. Demande un nouveau courriel.";
const goodPassword = (value: unknown): value is string =>
  typeof value === "string" && value.length >= 12 && value.length <= 128;

async function currentUser() {
  const id = (await getServerSession(authOptions))?.user?.id;
  return id ? db.user.findUnique({ where: { id } }) : null;
}

export async function requestReset(rawEmail: string): Promise<Reply> {
  const email = normalizeEmail(rawEmail);
  if (!email) return fail("Saisis une adresse e-mail valide.");
  if (await allowAuthAttempt("mail-reset", email)) {
    after(async () => {
      try {
        const user = await db.user.findUnique({ where: { email } });
        if (user) await sendAccountLink(user, "reset", email);
      } catch {
        console.error("Tapotam : livraison du courriel de récupération indisponible.");
      }
    });
  }
  return {
    ok: true,
    message:
      "Si un compte correspond à cette adresse, un lien de récupération te sera envoyé. Il est valable 30 minutes.",
  };
}

export async function resendVerification(): Promise<Reply> {
  const user = await currentUser();
  if (!user) return fail("Reconnecte-toi pour continuer.");
  if (user.emailVerifiedAt) return { ok: true, message: "Ton adresse est déjà vérifiée." };
  if (!(await allowAuthAttempt("mail-verify", user.email)))
    return fail("Trop de demandes. Réessaie dans quinze minutes.");
  try {
    await sendAccountLink(user, "verify", user.email);
  } catch {
    return fail("Le courriel n’a pas pu être envoyé. Réessaie dans un instant.");
  }
  return { ok: true, message: "Le lien de confirmation a été envoyé à ton adresse." };
}

export async function manageAccount(
  op: "password" | "email" | "delete",
  password: string,
  value: string,
): Promise<Reply> {
  const user = await currentUser();
  if (!user) return fail("Ta session a expiré. Reconnecte-toi.");
  if (
    typeof password !== "string" ||
    password.length > 128 ||
    !(await allowAuthAttempt("sensitive", user.email)) ||
    !(await verifyPassword(password, user.passwordHash))
  )
    return fail("Vérifie ton mot de passe ou réessaie plus tard.");
  if (op === "email") {
    const email = normalizeEmail(value);
    if (!email || email === user.email) return fail("Saisis une nouvelle adresse valide.");
    if (await db.user.findUnique({ where: { email }, select: { id: true } }))
      return fail("Cette adresse ne peut pas être utilisée.");
    if (!(await allowAuthAttempt("mail-verify", email)))
      return fail("Trop de demandes pour cette adresse. Réessaie dans quinze minutes.");
    try {
      await sendAccountLink(user, "email", email);
    } catch {
      return fail("Le courriel n’a pas pu être envoyé. Réessaie.");
    }
    return {
      ok: true,
      message: "Confirme le lien envoyé à la nouvelle adresse. Ton adresse actuelle reste active jusque-là.",
    };
  }
  if (op === "delete") {
    if (normalizeEmail(value) !== user.email)
      return fail("Recopie l’adresse actuelle du compte pour confirmer.");
    const removed = await db.user.deleteMany({ where: { id: user.id, sessionVersion: user.sessionVersion } });
    if (!removed.count) return fail("La session a changé. Reconnecte-toi.");
    return { ok: true, reconnect: true, message: "Ton compte et ta progression ont été supprimés." };
  }
  if (op !== "password" || !goodPassword(value))
    return fail("Choisis un mot de passe de 12 à 128 caractères.");
  if (value === password) return fail("Choisis un mot de passe différent de l’actuel.");
  const hash = await hashPassword(value);
  const changed = await db.$transaction(async (tx) => {
    const modified = await tx.user.updateMany({
      where: { id: user.id, sessionVersion: user.sessionVersion },
      data: { passwordHash: hash, sessionVersion: { increment: 1 } },
    });
    if (modified.count) await tx.accountToken.deleteMany({ where: { userId: user.id } });
    return modified.count;
  });
  return changed
    ? { ok: true, reconnect: true, message: "Ton mot de passe est modifié. Reconnecte-toi avec le nouveau." }
    : fail("Reconnecte-toi avant de réessayer.");
}

export async function redeemLink(kind: "confirm" | "reset", token: string, password: string): Promise<Reply> {
  if (
    !validToken(token) ||
    !["confirm", "reset"].includes(kind) ||
    typeof password !== "string" ||
    password.length > 128
  )
    return fail(invalidLink);
  const digest = tokenDigest(token);
  const link = await db.accountToken.findUnique({ where: { digest }, include: { user: true } });
  if (
    !link ||
    link.expiresAt <= new Date() ||
    link.version !== link.user.sessionVersion ||
    (kind === "reset" ? link.purpose !== "reset" : !["verify", "email"].includes(link.purpose))
  )
    return fail(invalidLink);
  if (
    kind === "confirm" &&
    (!(await allowAuthAttempt("sensitive", link.user.email)) ||
      !(await verifyPassword(password, link.user.passwordHash)))
  )
    return fail("Vérifie le mot de passe du compte ou réessaie plus tard.");
  if (kind === "reset" && !goodPassword(password))
    return fail("Choisis un mot de passe de 12 à 128 caractères.");
  const replacement = kind === "reset" ? await hashPassword(password) : null;
  try {
    const ok = await db.$transaction(async (tx) => {
      const used = await tx.accountToken.deleteMany({ where: { digest, expiresAt: { gt: new Date() } } });
      if (!used.count) return false;
      const modifiesSession = link.purpose !== "verify";
      const changed = await tx.user.updateMany({
        where: { id: link.userId, sessionVersion: link.version },
        data: {
          emailVerifiedAt: new Date(),
          ...(replacement ? { passwordHash: replacement } : {}),
          ...(link.purpose === "email" ? { email: link.destination } : {}),
          ...(modifiesSession ? { sessionVersion: { increment: 1 } } : {}),
        },
      });
      if (changed.count)
        await tx.accountToken.deleteMany({
          where: {
            userId: link.userId,
            ...(modifiesSession ? {} : { purpose: "verify", version: link.version }),
          },
        });
      return !!changed.count;
    });
    if (!ok) return fail(invalidLink);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")
      return fail("Cette adresse ne peut plus être utilisée.");
    throw error;
  }
  revalidatePath("/compte");
  return {
    ok: true,
    reconnect: link.purpose !== "verify",
    message:
      kind === "reset"
        ? "Ton mot de passe a été réinitialisé."
        : link.purpose === "email"
          ? "Ta nouvelle adresse est confirmée."
          : "Ton adresse e-mail est vérifiée.",
  };
}
