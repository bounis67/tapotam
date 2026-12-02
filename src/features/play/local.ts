"use client";
import { useSyncExternalStore } from "react";
const subscribe = () => () => {};
export function useBrowserReady() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
export function localRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function localWrite(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function clearLocal(prefix: string) {
  try {
    const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i));
    for (const key of keys) if (key?.startsWith(prefix)) localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
export function duration(ms: number) {
  const secs = Math.max(0, Math.floor(ms / 1000));
  return (
    Math.floor(secs / 60)
      .toString()
      .padStart(2, "0") +
    ":" +
    (secs % 60).toString().padStart(2, "0")
  );
}
export function speed(correct: number, ms: number) {
  return ms > 0 ? Math.round((correct * 12000) / ms) : 0;
}
