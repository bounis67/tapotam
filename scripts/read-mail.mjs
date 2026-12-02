import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import "dotenv/config";

const folder = resolve(process.env.TAPOTAM_MAIL_DIR || ".local/mail");
const entries = await readdir(folder).catch((error) => {
  if (error.code === "ENOENT") return [];
  throw error;
});
const recent = entries
  .filter((entry) => entry.endsWith(".json"))
  .sort()
  .slice(-5);
if (!recent.length) console.log("La boîte de développement est vide.");
for (const name of recent) {
  const mail = JSON.parse(await readFile(resolve(folder, name), "utf8"));
  console.log([mail.date, mail.to, mail.subject, mail.body].join("\n") + "\n");
}
