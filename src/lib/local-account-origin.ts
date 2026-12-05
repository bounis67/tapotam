import { headers } from "next/headers";
import { redirect } from "next/navigation";

// Cookies belong to the host. Existing sessions keep working on either local
// address; new account entry points share the address used for mail and login.
export async function canonicalizeLocalAccount(path: string) {
  const configured = process.env.NEXTAUTH_URL;
  if (!configured) return;
  const canonical = new URL(configured);
  const loopback = ["localhost", "127.0.0.1", "[::1]"];
  if (!loopback.includes(canonical.hostname)) return;
  const host = (await headers()).get("host");
  if (!host || host === canonical.host) return;
  const alternate = loopback.some((name) => host === name + (canonical.port ? ":" + canonical.port : ""));
  if (alternate) redirect(canonical.origin + path);
}
