import nodemailer from "tapotam-smtp";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";

export function mailOrigin() {
  const url = new URL(process.env.NEXTAUTH_URL || "http://127.0.0.1:3000");
  if (url.protocol !== "https:" && !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))
    throw new Error("Adresse publique HTTPS requise.");
  return url.origin;
}
export function isLocalMailbox() {
  return (
    !process.env.SMTP_URL && ["localhost", "127.0.0.1", "[::1]"].includes(new URL(mailOrigin()).hostname)
  );
}

/** @param {{to: string, subject: string, body: string}} message */
export async function deliverMail(message) {
  const { to, subject, body } = message;
  if (process.env.SMTP_URL) {
    if (!process.env.MAIL_FROM) throw new Error("Expéditeur SMTP manquant.");
    const relay = new URL(process.env.SMTP_URL);
    if (!["smtp:", "smtps:"].includes(relay.protocol)) throw new Error("Transport SMTP invalide.");
    const transport = nodemailer.createTransport({
      url: relay.href,
      requireTLS: !["localhost", "127.0.0.1", "[::1]"].includes(relay.hostname),
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });
    try {
      await transport.sendMail({
        from: process.env.MAIL_FROM,
        to: { name: "", address: to },
        subject,
        text: body,
      });
    } finally {
      transport.close();
    }
    return;
  }
  if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(mailOrigin()).hostname))
    throw new Error("Envoi SMTP indisponible.");
  const directory = resolve(/* turbopackIgnore: true */ process.env.TAPOTAM_MAIL_DIR || ".local/mail");
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const file = resolve(/* turbopackIgnore: true */ directory, Date.now() + "-" + randomUUID() + ".json");
  await writeFile(
    file + ".partial",
    JSON.stringify({ to, subject, body, date: new Date().toISOString() }, null, 2),
    { mode: 0o600, flag: "wx" },
  );
  await rename(file + ".partial", file);
}
