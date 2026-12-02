import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 &&
    /^[^\s@<>,;:"()[\]\\]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/iu.test(email) &&
    [...email].every((ch) => ch.charCodeAt(0) >= 32 && ch.charCodeAt(0) !== 127)
    ? email
    : null;
}

function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return ["scrypt-v1", salt, (await derive(password, salt)).toString("hex")].join(".");
}

export async function verifyPassword(password: string, stored?: string) {
  const [, salt, hash] = stored?.split(".") ?? [];
  const key = await derive(password, salt ?? "00000000000000000000000000000000");
  const expected = hash ? Buffer.from(hash, "hex") : Buffer.alloc(64);
  return expected.length === key.length && timingSafeEqual(expected, key) && !!stored;
}
