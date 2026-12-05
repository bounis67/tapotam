"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, Check, Pause, Play } from "lucide-react";
import { localRead, localWrite, speed, useBrowserReady } from "@/features/play/local";
import { useClock } from "@/features/play/use-clock";
import { loadBookEpisode, saveBookPosition } from "./actions";
import { bookId, lengths, typingCopy, type Episode, type Length } from "./text";

type Props = { initial: Episode; saved: number; account: string | null; exploring: boolean; offered: number };
const bookmarkStatus = {
  idle: "",
  saving: "Enregistrement…",
  account: "Marque-page enregistré sur ton compte.",
  device: "Marque-page enregistré sur cet appareil.",
  localFailure: "Stockage indisponible sur cet appareil.",
  offline: "Marque-page sur cet appareil. Synchronisation à réessayer.",
  unsaved: "Enregistrement interrompu.",
  session: "Ta session a changé. Rouvre le livre pour retrouver le lecteur du compte actuel.",
};
export function BookReader(props: Props) {
  const ready = useBrowserReady();
  return ready ? <Reader {...props} /> : <p role="status">Ouverture du livre…</p>;
}
function Reader({ initial, saved, account, exploring, offered }: Props) {
  const storage = "tapotam:lecture:" + (account ?? "invite") + ":" + bookId;
  const [length, setLength] = useState<Length>(() => {
    const stored = localRead<string>("tapotam:lecture:format", "court");
    return lengths.find((l) => l.value === stored)?.value ?? "court";
  });
  const [episode, setEpisode] = useState(initial);
  const [guestMark] = useState(() => {
    const stored = localRead<number>("tapotam:lecture:invite:" + bookId, 0);
    return Math.max(
      ...[offered, stored, 0].filter((n) => Number.isSafeInteger(n) && n >= 0 && n <= initial.total),
    );
  });
  const [index, setIndex] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState("");
  const [paused, setPaused] = useState(false);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");
  const [sync, setSync] = useState<keyof typeof bookmarkStatus>("idle");
  const [failedRead, setFailedRead] = useState<{ start: number; format: Length } | null>(null);
  const capture = useRef<HTMLInputElement>(null);
  const composing = useRef(false);
  const progress = useRef(initial.start);
  const applied = useRef(saved);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextRequest = useRef(0);
  const alive = useRef(true);
  const pendingWrite = useRef(false);
  const localOK = useRef(true);
  const clock = useClock(0);
  const done = index >= episode.text.length;
  const location = done ? episode.end : episode.start + index;
  useEffect(() => {
    if (!busy && window.matchMedia("(pointer:fine)").matches) capture.current?.focus({ preventScroll: true });
  }, [busy, episode.start]);

  const flush = useCallback(async () => {
    if (!account || exploring || pendingWrite.current || progress.current <= applied.current) return;
    pendingWrite.current = true;
    try {
      while (progress.current > applied.current) {
        const target = progress.current;
        const reply = await saveBookPosition(account, target);
        if (reply === "session") {
          if (alive.current) setSync("session");
          return;
        }
        if (reply !== "saved") throw Error();
        applied.current = target;
      }
      if (alive.current) setSync("account");
    } catch {
      if (alive.current) setSync(localOK.current ? "offline" : "unsaved");
    } finally {
      pendingWrite.current = false;
    }
  }, [account, exploring]);
  function remember(position: number) {
    if (position === progress.current) return;
    progress.current = position;
    if (exploring) return;
    const previous = localRead<number>(storage, 0);
    localOK.current = localWrite(storage, Math.max(Number.isSafeInteger(previous) ? previous : 0, position));
    if (account) {
      setSync("saving");
      if (!timer.current)
        timer.current = setTimeout(() => {
          timer.current = null;
          void flush();
        }, 420);
    } else setSync(localOK.current ? "device" : "localFailure");
  }
  const open = useCallback(async (start: number, format: Length) => {
    const sequence = ++nextRequest.current;
    setBusy(true);
    setMessage("");
    setFailedRead(null);
    try {
      const next = await loadBookEpisode(start, format);
      if (!alive.current || sequence !== nextRequest.current) return;
      setEpisode(next);
      setIndex(0);
      setMistakes(0);
      setWrong("");
      setPaused(false);
      progress.current = next.start;
      setLength(format);
      localWrite("tapotam:lecture:format", format);
    } catch {
      if (alive.current && sequence === nextRequest.current) setFailedRead({ start, format });
    } finally {
      if (alive.current && sequence === nextRequest.current) setBusy(false);
    }
  }, []);
  const initialLength = useRef(length);
  useEffect(() => {
    alive.current = true;
    const local = localRead<number>(storage, 0);
    const valid = Number.isSafeInteger(local) && local >= 0 && local <= initial.total ? local : 0;
    const start = exploring ? initial.start : Math.max(saved, valid);
    progress.current = start;
    if (start !== initial.start || initialLength.current !== "court") void open(start, initialLength.current);
    else setBusy(false);
    void flush();
    const leave = () => {
      void flush();
    };
    const visibility = () => {
      if (document.hidden) leave();
    };
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      alive.current = false;
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", visibility);
      void flush();
    };
  }, [storage, saved, initial.start, initial.total, exploring, open, flush]);
  function read(input: HTMLInputElement) {
    const letters = typingCopy(input.value);
    input.value = "";
    if (busy || paused || done || !letters) return;
    setMessage("");
    let cursor = index,
      errors = 0,
      miss = "";
    clock.start();
    for (const key of letters) {
      if (cursor === episode.text.length) break;
      if (key === episode.text[cursor]) {
        cursor++;
        miss = "";
      } else {
        errors++;
        miss = key;
      }
    }
    setIndex(cursor);
    setWrong(miss);
    setMistakes((n) => n + errors);
    const finished = cursor === episode.text.length;
    remember(finished ? episode.end : episode.start + cursor);
    if (finished) {
      clock.pause();
      void flush();
    }
  }
  const pages = useMemo(() => {
    const result: { start: number; text: string }[] = [];
    for (let at = 0; at < episode.text.length;) {
      let end = Math.min(episode.text.length, at + 460);
      if (end < episode.text.length) {
        const space = episode.text.lastIndexOf(" ", end);
        if (space > at) end = space + 1;
      }
      result.push({ start: at, text: episode.text.slice(at, end) });
      at = end;
    }
    return result;
  }, [episode.text]);
  const page = pages.find((p) => p.start + p.text.length > index) ?? pages.at(-1);
  const change = (position: number, format: Length) => {
    clock.reset(0);
    void flush();
    void open(position, format);
  };
  const home = "/libre/" + bookId;
  return (
    <section className="book-reader" data-position={location} aria-labelledby="book-chapter-title">
      <div className="reader-bar">
        <Link href="/libre">
          <ArrowLeft size={15} /> Bibliothèque
        </Link>
        <span>
          <Bookmark size={15} /> {exploring ? "Chapitre au choix" : "Mon marque-page"}
        </span>
      </div>
      <div className="reader-heading">
        <p className="reader-kicker">Le Tour du monde en quatre-vingts jours · Jules Verne</p>
        <h1 id="book-chapter-title">Chapitre {episode.chapter}</h1>
        <p>{episode.title}</p>
      </div>
      <fieldset className="book-formats" disabled={busy}>
        <legend>Longueur du passage</legend>
        {lengths.map((l) => (
          <button
            key={l.value}
            type="button"
            aria-pressed={length === l.value}
            onClick={() => {
              if (length !== l.value) change(location, l.value);
            }}
          >
            {l.label}
          </button>
        ))}
      </fieldset>
      <p className="book-length-note">{lengths.find((l) => l.value === length)?.description}</p>
      {busy ? (
        <p className="book-leaf" role="status">
          Ouverture du passage…
        </p>
      ) : failedRead ? (
        <div className="book-leaf" role="alert">
          <p>Ce passage n’a pas pu être chargé.</p>
          <button
            type="button"
            className="tool-key"
            onClick={() => void open(failedRead.start, failedRead.format)}
          >
            Réessayer d’ouvrir le passage
          </button>
        </div>
      ) : done ? (
        <div className="book-leaf book-done">
          <Check size={24} />
          <h2>{location === episode.total ? "Livre terminé." : "Passage terminé."}</h2>
          {episode.text.length > 0 && (
            <p>
              {episode.text.trim().split(/\s+/u).length} mots ·{" "}
              {Math.round((100 * index) / (index + mistakes))} % de précision
              {clock.ms > 0 && " · " + speed(index, clock.ms) + " mots/min"}
            </p>
          )}
          {location < episode.total ? (
            <button className="button primary" onClick={() => change(location, length)}>
              Lire la suite <ArrowRight size={16} />
            </button>
          ) : (
            <Link className="button primary" href={home + "?chapitre=1"}>
              Relire le roman
            </Link>
          )}
        </div>
      ) : (
        <div className="book-leaf">
          <div className="leaf-folio">
            <span>Texte à taper</span>
            <span>
              {index} / {episode.text.length} caractères
            </span>
          </div>
          <div className={"book-text-surface" + (wrong ? " book-miss" : "")}>
            <p className="book-text" aria-hidden="true">
              {Array.from(page?.text ?? "").map((char, i) => {
                const at = (page?.start ?? 0) + i;
                return (
                  <span key={at} data-ink={at < index ? "written" : at === index ? "cursor" : undefined}>
                    {char === " " && at === index ? "␣" : char}
                  </span>
                );
              })}
            </p>
            <span className="sr-only" id="book-model">
              {page?.text}
            </span>
            <input
              ref={capture}
              aria-label="Frappe du livre"
              aria-describedby="book-model book-feedback"
              aria-invalid={!!wrong}
              readOnly={paused}
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              onCompositionStart={() => {
                composing.current = true;
              }}
              onCompositionEnd={(e) => {
                composing.current = false;
                read(e.currentTarget);
              }}
              onChange={(e) => {
                if (!composing.current) read(e.currentTarget);
              }}
              onBlur={() => {
                clock.pause();
                void flush();
              }}
              onPaste={(e) => {
                e.preventDefault();
                setMessage("Tape le passage au clavier.");
              }}
            />
          </div>
          <div className="reading-controls">
            <p id="book-feedback" role="status">
              {paused
                ? "Lecture en pause."
                : wrong
                  ? "Tu as tapé " +
                    wrong +
                    ". Essaie " +
                    (episode.text[index] === " " ? "Espace" : episode.text[index]) +
                    "."
                  : "Tape sur la ligne. Les espaces s’affichent avec ␣."}
            </p>
            <button
              type="button"
              className="tool-key"
              onClick={() => {
                setPaused(!paused);
                if (paused) {
                  requestAnimationFrame(() => capture.current?.focus());
                } else {
                  clock.pause();
                  void flush();
                }
              }}
            >
              {paused ? <Play /> : <Pause />}
              {paused ? "Reprendre" : "Pause"}
            </button>
          </div>
        </div>
      )}
      {message && <p role="status">{message}</p>}
      <div className="book-bookmark">
        <Bookmark size={18} />
        {exploring ? (
          <p>
            Tu explores ce chapitre. <Link href={home}>Retrouver mon marque-page</Link>
          </p>
        ) : (
          <p>
            {bookmarkStatus[sync] ||
              (account
                ? "Ton compte conserve ta place dans le livre."
                : "Ta place est gardée sur ce navigateur.")}
            {!account && location > 0 && (
              <>
                {" "}
                <Link href={"/connexion?retour=" + encodeURIComponent(home + "?marque=" + location)}>
                  Garder ma place sur mon compte
                </Link>
              </>
            )}
            {account && guestMark > Math.max(saved, location) && !busy && (
              <>
                {" "}
                <button
                  className="text-button"
                  onClick={() => {
                    remember(guestMark);
                    change(guestMark, length);
                  }}
                >
                  Reprendre mon marque-page invité
                </button>
              </>
            )}
            {sync === "session" && (
              <button className="text-button" onClick={() => window.location.reload()}>
                Rouvrir le livre
              </button>
            )}
            {sync === "unsaved" || sync === "offline" ? (
              <button className="text-button" onClick={() => void flush()}>
                Synchroniser
              </button>
            ) : null}
          </p>
        )}
      </div>
    </section>
  );
}
