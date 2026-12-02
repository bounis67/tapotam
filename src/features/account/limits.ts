import { createHash } from "node:crypto";
import { db } from "@/lib/db";

export async function allowAuthAttempt(scope: "signup" | "signin", email: string) {
  const period = 15 * 60 * 1000;
  const bucket = Math.floor(Date.now() / period);
  const key = [scope, bucket, createHash("sha256").update(email).digest("hex")].join("/");
  const [, result] = await db.$transaction([
    db.authLimit.deleteMany({ where: { expiresAt: { lte: new Date() } } }),
    db.authLimit.upsert({ where: { key }, update: { count: { increment: 1 } },
      create: { key, count: 1, expiresAt: new Date((bucket + 1) * period) } }),
  ]);
  return result.count <= (scope === "signup" ? 5 : 12);
}
