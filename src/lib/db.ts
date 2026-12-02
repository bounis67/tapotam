import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "@/generated/prisma/client";
import { databaseUrl } from "./database-url";

const cache = globalThis as typeof globalThis & { tapotamDb?: PrismaClient };
export const db = cache.tapotamDb ?? new PrismaClient({ adapter: new PrismaLibSql({ url: databaseUrl() }) });
if (process.env.NODE_ENV !== "production") cache.tapotamDb = db;
