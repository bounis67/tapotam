import { randomBytes } from "node:crypto";
import { closeSync, mkdirSync, openSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { parse } from "dotenv";
import { databaseFile } from "../src/lib/database-url.ts";

const file = new URL("../.env", import.meta.url);
let source = "";
try {
  source = readFileSync(file, "utf8");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const existing = parse(source);
const defaults = {
  DATABASE_URL: "file:./prisma/tapotam.db",
  NEXTAUTH_URL: "http://127.0.0.1:3000",
  NEXTAUTH_SECRET: randomBytes(32).toString("base64url"),
};
let changed = false;
for (const [name, value] of Object.entries(defaults)) {
  if (process.env[name] || existing[name]) continue;
  const replacement = name + "=" + value;
  const emptyLine = new RegExp("^" + name + "=\\s*$", "m");
  source = emptyLine.test(source) ? source.replace(emptyLine, replacement) : source.trimEnd() + "\n" + replacement + "\n";
  changed = true;
}
if (changed) writeFileSync(file, source.trimStart().trimEnd() + "\n", { mode: 0o600 });
const database = databaseFile(process.env.DATABASE_URL || existing.DATABASE_URL || defaults.DATABASE_URL);
mkdirSync(dirname(database), { recursive: true });
closeSync(openSync(database, "a", 0o600));
