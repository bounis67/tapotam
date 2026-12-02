"use client";
import type { Passage } from "./library";
import { clearLocal, localRead, localWrite } from "./local";

export const freePrefix = "tapotam:libre:v2:";
const key = freePrefix + "personal";
export type PassageRevision = { id: string; revision?: number };
type Mutation =
  | { operation: "add" | "edit"; original: PassageRevision | null; title: string; text: string }
  | { operation: "remove"; original: PassageRevision }
  | { operation: "erase" };
type Change = { ok: true; items: Passage[]; item?: Passage } | { ok: false; message: string };

export function loadPersonal(): Passage[] {
  const values = localRead<unknown>(key, []);
  if (!Array.isArray(values)) return [];
  return values
    .filter(
      (p): p is Passage =>
        p &&
        typeof p.id === "string" &&
        p.id.startsWith("perso-") &&
        typeof p.title === "string" &&
        p.theme === "Mes textes" &&
        Array.isArray(p.sentences) &&
        p.sentences.length &&
        p.sentences.every((s: unknown) => typeof s === "string"),
    )
    .slice(0, 12);
}

export async function changePersonal(mutation: Mutation): Promise<Change> {
  const unavailable: Change = {
    ok: false,
    message: "La sauvegarde locale est indisponible sur ce navigateur.",
  };
  function apply(): Change {
    if (mutation.operation === "erase") {
      if (!clearLocal(freePrefix) || !localWrite(freePrefix + "epoch", crypto.randomUUID()))
        return unavailable;
      return { ok: true, items: [] };
    }
    const items = loadPersonal();
    const previous = mutation.original && items.find((p) => p.id === mutation.original!.id);
    if (mutation.original && (!previous || previous.revision !== mutation.original.revision)) {
      return {
        ok: false,
        message: "Ce texte a changé dans un autre onglet. Rouvre sa dernière version avant de le modifier.",
      };
    }
    if (mutation.operation === "remove") {
      const remaining = items.filter((p) => p.id !== mutation.original.id);
      if (!localWrite(key, remaining)) return unavailable;
      clearLocal(freePrefix + mutation.original.id + ":");
      return { ok: true, items: remaining };
    }
    if (!previous && items.length >= 12)
      return {
        ok: false,
        message:
          "Ta bibliothèque contient déjà douze textes personnels. Supprime un texte pour en ajouter un nouveau.",
      };
    const item: Passage = {
      id: previous?.id ?? "perso-" + crypto.randomUUID(),
      revision: (previous?.revision ?? 0) + 1,
      title: mutation.title,
      theme: "Mes textes",
      sentences: mutation.text.split(/(?<=[.!?…])\s+/u),
    };
    const next = previous ? items.map((p) => (p.id === previous.id ? item : p)) : [...items, item];
    if (!localWrite(key, next)) return unavailable;
    if (previous) clearLocal(freePrefix + previous.id + ":");
    return { ok: true, items: next, item };
  }
  try {
    return navigator.locks ? await navigator.locks.request(key, apply) : apply();
  } catch {
    return unavailable;
  }
}
