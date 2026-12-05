"use server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { bookId, type Length } from "./text";
import { bookSize, episodeAt } from "./catalog";

export async function loadBookEpisode(position: number, length: Length) {
  return episodeAt(position, length === "chapitre" || length === "cinq-minutes" ? length : "court");
}

export async function saveBookPosition(expectedUser: string, position: number) {
  const userId = (await getServerSession(authOptions))?.user?.id;
  if (!userId || userId !== expectedUser) return "session";
  if (!Number.isSafeInteger(position) || position < 0 || position > bookSize) return "invalid";
  // Delayed saves from another device cannot rewind a reader's bookmark.
  await db.$executeRaw`INSERT INTO "BookBookmark" ("userId","bookId","position") VALUES (${userId},${bookId},${position})
    ON CONFLICT ("userId","bookId") DO UPDATE SET "position"=MAX("BookBookmark"."position",excluded."position")`;
  return "saved";
}
