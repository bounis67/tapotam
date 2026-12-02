import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { deliverMail, mailOrigin } from "@/lib/delivery.mjs";

export type Purpose = "verify" | "reset" | "email";
const messages = {
  verify: [
    "Confirme ton adresse e-mail",
    "Confirme l’adresse associée à ton compte Tapotam.",
    "/compte/confirmer",
    1440,
  ],
  email: [
    "Confirme ta nouvelle adresse",
    "Confirme ta nouvelle adresse pour te connecter à Tapotam.",
    "/compte/confirmer",
    60,
  ],
  reset: [
    "Choisis un nouveau mot de passe",
    "Tu as demandé à réinitialiser ton mot de passe Tapotam.",
    "/mot-de-passe/nouveau",
    30,
  ],
} as const;

export const tokenDigest = (token: string) => createHash("sha256").update(token).digest("hex");
export const validToken = (token: unknown): token is string =>
  typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token);

export async function sendAccountLink(
  user: { id: string; sessionVersion: number },
  purpose: Purpose,
  destination: string,
) {
  const [subject, intro, path, minutes] = messages[purpose];
  const url = new URL(path, mailOrigin());
  const token = randomBytes(32).toString("base64url");
  url.hash = "jeton=" + token;
  const digest = tokenDigest(token);
  const values = {
    digest,
    destination,
    version: user.sessionVersion,
    expiresAt: new Date(Date.now() + minutes * 60000),
  };
  const issuedAt = new Date();
  const issued = await db.accountToken.create({
    data: { userId: user.id, purpose, issuedAt, ...values },
    select: { id: true },
  });
  try {
    await deliverMail({
      to: destination,
      subject: "Tapotam · " + subject,
      body: [
        intro,
        url.href,
        "Ce lien est personnel et valable " + (minutes === 1440 ? "24 heures." : minutes + " minutes."),
        "Si tu n’es pas à l’origine de cette demande, tu peux ignorer ce message.",
      ].join("\n\n"),
    });
  } catch (error) {
    await db.accountToken.deleteMany({ where: { digest } });
    throw error;
  }
  // An undelivered replacement must never invalidate a link in the user's inbox.
  await db.accountToken.deleteMany({
    where: {
      userId: user.id,
      purpose,
      version: user.sessionVersion,
      OR: [{ issuedAt: null }, { issuedAt: { lt: issuedAt } }, { issuedAt, id: { lt: issued.id } }],
    },
  });
}
