"use client";

import { useSyncExternalStore } from "react";
import { isMode, type Result } from "./lessons";

const storageKey = "tapotam:derniere-seance:v1";
let volatileProgress: string | null = null;

export function clearQuickProgress() {
  volatileProgress = null;
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    /* The in-memory copy is cleared. */
  }
  window.dispatchEvent(new Event(storageKey));
}

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(storageKey, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(storageKey, notify);
  };
}

function snapshot() {
  if (volatileProgress !== null) return volatileProgress;
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function decode(raw: string | null): Result | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (
      !data ||
      !isMode(data.mode) ||
      !Number.isInteger(data.accuracy) ||
      data.accuracy < 0 ||
      data.accuracy > 100 ||
      !Number.isSafeInteger(data.mistakes) ||
      data.mistakes < 0 ||
      !Array.isArray(data.reviewKeys) ||
      data.reviewKeys.length > 2 ||
      !data.reviewKeys.every(
        (key: unknown) => typeof key === "string" && /^[a-zàâäçéèêëîïôöùûüÿœ]$/u.test(key),
      )
    ) {
      return null;
    }
    return { mode: data.mode, accuracy: data.accuracy, mistakes: data.mistakes, reviewKeys: data.reviewKeys };
  } catch {
    return null;
  }
}

const serverSnapshot = (): undefined => undefined;

export function useLastResult() {
  const raw = useSyncExternalStore<string | null | undefined>(subscribe, snapshot, serverSnapshot);
  return raw === undefined ? undefined : decode(raw);
}

export function saveResult(result: Result): boolean {
  const value = JSON.stringify(result);
  try {
    window.localStorage.setItem(storageKey, value);
    volatileProgress = null;
  } catch {
    volatileProgress = value;
  }
  window.dispatchEvent(new Event(storageKey));
  return volatileProgress === null;
}
