"use client";
import { useCallback, useEffect, useRef, useState } from "react";
export function useClock(initial = 0) {
  const base = useRef(initial);
  const since = useRef<number | null>(null);
  const [status, setStatus] = useState<"idle" | "running" | "paused">(initial ? "paused" : "idle");
  const [ms, setMs] = useState(initial);
  const read = useCallback(
    () => base.current + (since.current === null ? 0 : performance.now() - since.current),
    [],
  );
  const start = useCallback(() => {
    if (since.current === null) {
      since.current = performance.now();
      setStatus("running");
    }
  }, []);
  const pause = useCallback(() => {
    if (since.current !== null) {
      base.current = read();
      since.current = null;
      setMs(base.current);
      setStatus("paused");
    }
  }, [read]);
  const reset = useCallback((value = 0) => {
    base.current = value;
    since.current = null;
    setMs(value);
    setStatus(value ? "paused" : "idle");
  }, []);
  useEffect(() => {
    if (status !== "running") return;
    const tick = window.setInterval(() => setMs(read()), 180);
    const hide = () => {
      if (document.hidden) pause();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", pause);
    return () => {
      clearInterval(tick);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", pause);
    };
  }, [status, read, pause]);
  return { ms, status, start, pause, reset, read };
}
