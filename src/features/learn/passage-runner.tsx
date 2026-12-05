"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, Check, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { normalizeTyping } from "@/features/practice/scoring";
import { restartPassage, savePassage, type ActiveLesson, type LessonOutcome, type Track } from "./actions";
import { course, type Lesson } from "./curriculum";
import { KeyboardGuide } from "./keyboard";
import { guidance, isDeadLetter } from "./keymap";
import { LessonPrimer, nameKey } from "./lesson-primer";
import { mistakeSound } from "./audio";
import { localRead, localWrite } from "@/features/play/local";
import { dateLabel, passMark } from "./schedule";
import {
  applyCharacters,
  errorsEqual,
  insertedText,
  mergePosition,
  type Stroke,
  type Position,
} from "./stream";

function recover(run: ActiveLesson): Stroke {
  let point: Position = run;
  try {
    const item = JSON.parse(sessionStorage.getItem("tapotam:frappe:" + run.id) ?? "null");
    if (
      item &&
      Number.isInteger(item.position) &&
      item.position >= run.position &&
      item.position <= run.text.length &&
      item.text === run.text &&
      item.errors &&
      typeof item.errors === "object" &&
      !Array.isArray(item.errors) &&
      Object.entries(item.errors).every(
        ([k, n]) =>
          k.length === 1 &&
          run.text.toLowerCase().includes(k) &&
          typeof n === "number" &&
          Number.isInteger(n) &&
          n >= 0 &&
          n <= 10000,
      )
    ) {
      point = mergePosition(run, item);
    }
  } catch {
    /* The account checkpoint is always available. */
  }
  return { position: point.position, errors: point.errors, wrong: "" };
}
function remember(id: string, text: string, s: Position) {
  try {
    sessionStorage.setItem(
      "tapotam:frappe:" + id,
      JSON.stringify({ text, position: s.position, errors: s.errors }),
    );
  } catch {
    /* Optional reload buffer. */
  }
}
const same = (a: Position, b: Position) => a.position === b.position && errorsEqual(a.errors, b.errors);

export function PassageRunner({
  run,
  lesson,
  number,
  track,
  skipPrimer,
  onRestart,
}: {
  run: ActiveLesson;
  lesson: Lesson;
  number: number;
  track: Track;
  skipPrimer: boolean;
  onRestart: (run: ActiveLesson) => void;
}) {
  const [view, setView] = useState(() => recover(run));
  const [primer, setPrimer] = useState(() => {
    if (skipPrimer || track === "review" || view.position || Object.keys(view.errors).length) return false;
    try {
      return !sessionStorage.getItem("tapotam:tuto:" + run.id);
    } catch {
      return true;
    }
  });
  const [sound, setSound] = useState(() => localRead("tapotam:son-erreur", true));
  const [restarting, setRestarting] = useState(false);
  const [actualKey, setActualKey] = useState("");
  const [manualCue, setManualCue] = useState<boolean | null>(null);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restartingRef = useRef(false);
  const live = useRef(view),
    server = useRef<Position & { version: number }>(run);
  const mounted = useRef(false),
    writing = useRef(false),
    finished = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const buffer = useRef(""),
    composing = useRef(false);
  const input = useRef<HTMLInputElement>(null),
    resultTitle = useRef<HTMLHeadingElement>(null);
  const [hands, setHands] = useState(true),
    [paused, setPaused] = useState(false),
    [focused, setFocused] = useState(false);
  const [accentReady, setAccentReady] = useState(false),
    [notice, setNotice] = useState("");
  const [problem, setProblem] = useState(""),
    [result, setResult] = useState<LessonOutcome | null>(null);
  const [reopen, setReopen] = useState(false);
  const { id, text } = run;
  const drain = useCallback(async () => {
    if (writing.current || finished.current || restartingRef.current) return;
    writing.current = true;
    try {
      while (!same(live.current, server.current) && !finished.current && !restartingRef.current) {
        const sent = live.current;
        const reply = await savePassage(id, server.current.version, {
          text: text.slice(0, sent.position),
          errors: sent.errors,
        });
        if (restartingRef.current) break;
        if ("error" in reply) {
          if (mounted.current) {
            setProblem(reply.error);
            setReopen(!!reply.reopen);
          }
          break;
        }
        if ("result" in reply) {
          finished.current = true;
          try {
            sessionStorage.removeItem("tapotam:frappe:" + id);
          } catch {}
          if (mounted.current) {
            setProblem("");
            setResult(reply.result);
          }
          break;
        }
        server.current = reply.saved;
        const combined = mergePosition(live.current, reply.saved);
        if (!same(live.current, combined)) {
          live.current = { ...combined, wrong: "" };
          remember(id, text, live.current);
          if (mounted.current) setView(live.current);
        }
        if (mounted.current) setProblem("");
      }
    } catch {
      if (mounted.current) setProblem("Enregistrement interrompu. Ta frappe est conservée dans cet onglet.");
    } finally {
      writing.current = false;
    }
  }, [id, text]);
  const queue = useCallback(
    (now = false) => {
      if (now && timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
      }
      if (now) {
        void drain();
        return;
      }
      if (!timer.current) {
        timer.current = setTimeout(() => {
          timer.current = null;
          void drain();
        }, 650);
      }
    },
    [drain],
  );
  useEffect(() => {
    mounted.current = true;
    queue();
    const hide = () => {
      if (document.hidden) queue(true);
    };
    document.addEventListener("visibilitychange", hide);
    const leave = () => queue(true);
    window.addEventListener("pagehide", leave);
    return () => {
      mounted.current = false;
      document.removeEventListener("visibilitychange", hide);
      if (pressTimer.current) clearTimeout(pressTimer.current);
      window.removeEventListener("pagehide", leave);
      if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
      }
      void drain();
    };
  }, [queue, drain]);
  useEffect(() => {
    if (!primer && window.matchMedia("(pointer:fine)").matches) input.current?.focus({ preventScroll: true });
  }, [primer]);
  useEffect(() => {
    if (result) resultTitle.current?.focus();
  }, [result]);
  function accept(field: HTMLInputElement) {
    if (paused || reopen || finished.current || restartingRef.current) return;
    const raw = normalizeTyping(field.value);
    const old = buffer.current;
    if (raw === old) return;
    buffer.current = raw;
    const inserted = insertedText(old, raw);
    const next = inserted ? applyCharacters(live.current, inserted, text) : { ...live.current, wrong: "" };
    if (inserted) {
      setActualKey(inserted.at(-1) ?? "");
      if (pressTimer.current) clearTimeout(pressTimer.current);
      pressTimer.current = setTimeout(() => setActualKey(""), 170);
      if (next.errors !== live.current.errors) mistakeSound(sound);
    }
    live.current = next;
    setView(next);
    setAccentReady(false);
    setNotice("");
    remember(id, text, next);
    if (raw.length > 1024) {
      field.value = "";
      buffer.current = "";
    }
    queue(next.position === text.length);
  }
  const toggleHands = useCallback(() => {
    setHands((visible) => !visible);
    if (!paused && !finished.current && window.matchMedia("(pointer:fine)").matches)
      input.current?.focus({ preventScroll: true });
  }, [paused]);
  const done = view.position === text.length;
  const expected = text[view.position] ?? "";
  const progress = Math.floor((100 * view.position) / text.length);
  const cue = manualCue ?? (track === "learn" && progress < 75);
  function toggleSound() {
    setSound(!sound);
    localWrite("tapotam:son-erreur", !sound);
  }
  async function restart() {
    if (restartingRef.current || done) return;
    restartingRef.current = true;
    setRestarting(true);
    try {
      const fresh = await restartPassage(id);
      if ("error" in fresh) throw new Error(fresh.error);
      try {
        sessionStorage.removeItem("tapotam:frappe:" + id);
      } catch {}
      onRestart(fresh);
    } catch (error) {
      restartingRef.current = false;
      setRestarting(false);
      setProblem(error instanceof Error ? error.message : "Reprise interrompue. Réessaie.");
    }
  }
  const resume = () => {
    setPaused(false);
    if (!paused) input.current?.focus({ preventScroll: true });
    else requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
  };
  if (result) {
    const following = course.find((l) => l.id === result.nextId);
    const learning = track === "learn";
    return (
      <section className="lesson-finish">
        <span className="finish-mark">
          <Check aria-hidden="true" />
        </span>
        <p className="eyebrow">
          {learning ? "Apprentissage" : "Révision"} · {lesson.title}
        </p>
        <h1 ref={resultTitle} tabIndex={-1}>
          {learning ? "Leçon terminée." : "Révision terminée."}
        </h1>
        <dl className="results">
          <div>
            <dt>Précision</dt>
            <dd>{result.accuracy} %</dd>
          </div>
          <div>
            <dt>Erreurs de frappe</dt>
            <dd>{result.mistakes}</dd>
          </div>
        </dl>
        {learning && following && (
          <p className="finish-next">
            Tu peux maintenant passer à <strong>{following.title}</strong>.
          </p>
        )}
        <p className="finish-review">
          {!learning && result.accuracy < passMark
            ? "Ce geste reste à travailler dans les révisions."
            : result.nextReview
              ? "Prochaine révision prévue le " + dateLabel(result.nextReview) + "."
              : "Tous les rappels de cette leçon sont terminés."}
        </p>
        <div className="hero-buttons">
          {learning && following ? (
            <Link className="button primary" href={"/apprendre/" + following.id}>
              Leçon suivante · {following.title}
            </Link>
          ) : (
            <Link className="button primary" href={learning ? "/reviser" : "/apprendre"}>
              {learning ? "Ouvrir les révisions" : "Continuer l’apprentissage"}
            </Link>
          )}
          <Link className="quiet-link" href={learning ? "/apprendre" : "/reviser"}>
            {learning ? "Mon parcours" : "Mes révisions"}
          </Link>
        </div>
      </section>
    );
  }
  if (primer)
    return (
      <LessonPrimer
        lesson={lesson}
        number={number}
        resume={view.position > 0}
        sound={sound}
        onSound={toggleSound}
        onStart={() => {
          try {
            sessionStorage.setItem("tapotam:tuto:" + id, "1");
          } catch {}
          buffer.current = "";
          composing.current = false;
          setPaused(false);
          setPrimer(false);
        }}
      />
    );
  return (
    <section className="live-lesson" aria-labelledby="live-title">
      <header className="live-title">
        <div>
          <p className="eyebrow">
            {track === "learn" ? "Apprentissage" : "Révision"} · Leçon {number} / {course.length}
          </p>
          <h1 id="live-title">{lesson.title}</h1>
          <p className="live-goal">{lesson.goal}</p>
        </div>
        <div className="lesson-tools">
          <button
            className="tool-key"
            type="button"
            onClick={() => {
              queue(true);
              setPrimer(true);
            }}
            disabled={done || restarting}
          >
            <BookOpen /> Revoir le geste
          </button>
          <button
            className="tool-key"
            type="button"
            aria-pressed={sound}
            onClick={() => {
              toggleSound();
              if (!paused) input.current?.focus({ preventScroll: true });
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />} Son {sound ? "activé" : "coupé"}
          </button>
          <button
            type="button"
            className="rail-pause"
            disabled={done || restarting}
            onClick={() => {
              if (paused) resume();
              else {
                setPaused(true);
                queue(true);
              }
            }}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />} {paused ? "Reprendre" : "Pause"}
          </button>
        </div>
      </header>
      <div className="type-console">
        <div className="rail-meta">
          <span>Texte à taper</span>
          <span>
            {view.position} / {text.length} caractères
          </span>
        </div>
        <div
          className={"rail-window" + (view.wrong ? " rail-error" : "") + (paused ? " rail-paused" : "")}
          data-position={view.position}
        >
          <div
            className="rail-tape"
            aria-hidden="true"
            style={{ transform: "translateX(-" + view.position + "ch)" }}
          >
            {Array.from(text).map((letter, i) => (
              <span
                key={i}
                data-char={i < view.position ? "past" : i === view.position ? "current" : "ahead"}
              >
                {letter === " " && i === view.position ? "␣" : letter}
                {i === view.position && view.wrong && (
                  <small className="wrong-key">{view.wrong === " " ? "␣" : view.wrong}</small>
                )}
              </span>
            ))}
          </div>
          <span className="fixed-caret" aria-hidden="true" />
          <p className="sr-only" id="passage-model">
            {text}
          </p>
          <input
            ref={input}
            className="rail-capture"
            aria-label="Frappe de la leçon"
            aria-describedby="passage-model passage-feedback"
            aria-invalid={!!view.wrong}
            readOnly={paused || done || restarting || reopen}
            type="text"
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              queue(true);
            }}
            onPointerUp={(e) => {
              const el = e.currentTarget;
              el.setSelectionRange(el.value.length, el.value.length);
            }}
            onKeyDown={(e) => {
              if (e.key === "Dead" && isDeadLetter(expected)) setAccentReady(true);
            }}
            onCompositionStart={() => {
              composing.current = true;
            }}
            onCompositionEnd={(e) => {
              composing.current = false;
              accept(e.currentTarget);
            }}
            onChange={(e) => {
              if (!composing.current) accept(e.currentTarget);
            }}
            onPaste={(e) => {
              e.preventDefault();
              setNotice("Saisis le passage au clavier.");
            }}
            onDrop={(e) => e.preventDefault()}
          />
          {(paused || !focused) && !done && !restarting && !reopen && (
            <button type="button" className="rail-resume" onClick={resume}>
              <Play size={16} /> {paused ? "Reprendre la frappe" : "Reprendre ici"}
            </button>
          )}
        </div>
        <div className="rail-under">
          <p id="passage-feedback" role="status">
            {reopen
              ? "Le passage actif se trouve dans un autre onglet."
              : restarting
                ? "Reprise depuis le début…"
                : paused
                  ? "En pause."
                  : done
                    ? problem
                      ? "Passage terminé. Le bilan reste à enregistrer."
                      : "Fin du passage. Enregistrement du bilan…"
                    : !focused
                      ? "La frappe est suspendue. Choisis « Reprendre ici » pour continuer."
                      : notice ||
                        (view.wrong
                          ? nameKey(view.wrong) +
                            " tapé. Essaie " +
                            nameKey(expected) +
                            " · " +
                            guidance(expected, accentReady).hint +
                            "."
                          : cue
                            ? "Suis la lettre au curseur."
                            : "Essaie de mémoire. Tu peux réafficher le guidage.")}
          </p>
          <span className="rail-percent">{progress} %</span>
        </div>
        <progress aria-label="Progression de la leçon" value={view.position} max={text.length} />
      </div>
      {problem && (
        <div className="save-error" role="alert">
          {problem}{" "}
          {reopen ? (
            <button type="button" className="text-button" onClick={() => window.location.reload()}>
              Retrouver le passage actif
            </button>
          ) : (
            <button type="button" className="text-button" onClick={() => queue(true)}>
              <RotateCcw size={14} /> Réessayer
            </button>
          )}
        </div>
      )}
      <KeyboardGuide
        expected={expected}
        accentReady={accentReady}
        showHands={hands}
        showCue={cue || !!view.wrong}
        pressed={actualKey}
        onToggleHands={toggleHands}
      />
      <div className="passage-bottom">
        <button
          className="tool-key"
          type="button"
          aria-pressed={cue}
          disabled={done}
          onClick={() => {
            setManualCue(!cue);
            if (!paused) input.current?.focus({ preventScroll: true });
          }}
        >
          {cue ? "Masquer le guidage" : "Afficher le guidage"}
        </button>
        <button className="tool-key" type="button" disabled={done || restarting} onClick={restart}>
          <RotateCcw /> Recommencer le passage
        </button>
      </div>
    </section>
  );
}
