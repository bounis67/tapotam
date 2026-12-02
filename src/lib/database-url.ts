import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function databaseFile(value = process.env.DATABASE_URL || "file:./prisma/tapotam.db") {
  if (!value.startsWith("file:")) throw new Error("DATABASE_URL doit désigner un fichier SQLite.");
  return value.startsWith("file://") ? fileURLToPath(value) : resolve(value.slice(5));
}

export function databaseUrl() {
  return "file:" + databaseFile().replaceAll("\\", "/");
}
