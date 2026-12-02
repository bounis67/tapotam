"use server";

import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { hashPassword, normalizeEmail } from "./password";
import { allowAuthAttempt } from "./limits";

export async function registerAccount(rawEmail: string, password: string): Promise<string | null> {
  const email = normalizeEmail(rawEmail);
  if (!email) return "Saisis une adresse e-mail valide.";
  if (typeof password !== "string" || password.length < 12 || password.length > 128) {
    return "Choisis un mot de passe de 12 à 128 caractères.";
  }
  if (!await allowAuthAttempt("signup", email)) return "Plusieurs essais se suivent. Réessaie dans quinze minutes.";
  try {
    await db.user.create({ data: { email, passwordHash: await hashPassword(password) } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return "Inscription impossible avec cette adresse. Essaie de te connecter.";
    }
    throw error;
  }
  return null;
}
