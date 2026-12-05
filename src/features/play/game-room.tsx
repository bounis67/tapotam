"use client";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Crosshair, Gamepad2, Pause, Play, Timer, Trophy } from "lucide-react";
import { emptyAttempt, scoreEdit } from "@/features/practice/scoring";
import { TypedModel } from "@/features/practice/typed-model";
import { Button } from "@/components/ui/button";
import { clearLocal, duration, localRead, localWrite, useBrowserReady } from "./local";
import { useClock } from "./use-clock";
import { RiverCrossing } from "./river-crossing";
import styles from "./river.module.css";

type Mode = "precision" | "sprint";
type Level = "classique" | "accents";
const lists = {
  classique:
    "touche atelier clavier pouce rythme plume corail nuance lettre main jardin tapis vitre orange carnet dessin rouleau encre papier trait tempo corde plage chemin nuage branche maison livre boucle montre tasse silence".split(
      " ",
    ),
  accents:
    "rivière forêt mélodie fenêtre éclat déjà île fraîcheur lumière canoë étoile café côté façade leçon maïs fête vêtement théâtre élève collège poésie pétale trèfle cerise été océan zèbre crépuscule piqûre flûte".split(
      " ",
    ),
};
function shuffled(level: Level) {
  const arr = [...lists[level]];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
const stats = () => ({ words: 0, clean: 0, strokes: 0, errors: 0, streak: 0, longest: 0 });
type Score = ReturnType<typeof stats>;
const prefix = "tapotam:jeux:v2:";
function loadRecords(): Record<string, number> {
  const raw = localRead<unknown>(prefix + "records", {});
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).filter(
      ([key, score]) =>
        /^(precision|sprint)-(classique|accents)-(5|30|60)$/.test(key) &&
        typeof score === "number" &&
        Number.isSafeInteger(score) &&
        score >= 0,
    ),
  );
}
function Game() {
  const [mode, setMode] = useState<Mode>("precision");
  const [level, setLevel] = useState<Level>("classique");
  const [seconds, setSeconds] = useState(30);
  const [phase, setPhase] = useState<"ready" | "active" | "ended">("ready");
  const [target, setTarget] = useState("");
  const [draft, setDraft] = useState("");
  const [view, setView] = useState<Score>(stats);
  const [records, setRecords] = useState(loadRecords);
  const [note, setNote] = useState("");
  const key = [mode, level, mode === "sprint" ? seconds : 5].join("-");
  const clock = useClock();
  const bag = useRef<string[]>([]);
  const tally = useRef(stats());
  const attempt = useRef(emptyAttempt());
  const active = useRef(false);
  const composing = useRef(false);
  const field = useRef<HTMLInputElement>(null);
  const pauseClock = clock.pause;
  const readClock = clock.read;
  const end = useCallback(() => {
    if (!active.current) return;
    active.current = false;
    pauseClock();
    const result = { ...tally.current };
    if (mode === "sprint") {
      result.strokes += attempt.current.strokes;
      result.errors += Object.values(attempt.current.errors).reduce((a, b) => a + b, 0);
    }
    const value = mode === "precision" ? result.clean : result.words;
    const previous = loadRecords();
    const next = { ...previous, [key]: Math.max(Number(previous[key]) || 0, value) };
    const kept = localWrite(prefix + "records", next);
    setRecords(next);
    setNote(kept ? "" : "Le record reste dans cet onglet.");
    setView(result);
    setPhase("ended");
  }, [mode, key, pauseClock]);
  useEffect(() => {
    if (phase !== "active" || mode !== "sprint" || clock.status !== "running") return;
    const timer = window.setTimeout(
      () => {
        if (readClock() + 2 >= seconds * 1000) end();
      },
      Math.max(0, seconds * 1000 - readClock()),
    );
    return () => clearTimeout(timer);
  }, [phase, mode, seconds, clock.status, end, readClock]);
  function nextWord() {
    if (!bag.current.length) bag.current = shuffled(level);
    setTarget(bag.current.pop()!);
    setDraft("");
    attempt.current = emptyAttempt();
    requestAnimationFrame(() => field.current?.focus());
  }
  function start() {
    clock.reset();
    tally.current = stats();
    setView(tally.current);
    bag.current = [];
    active.current = true;
    setPhase("active");
    setNote("");
    nextWord();
  }
  function enter(raw: string) {
    if (!active.current || clock.status === "paused") return;
    if (mode === "sprint" && readClock() >= seconds * 1000) {
      end();
      return;
    }
    const text = raw.normalize("NFC");
    if (text === attempt.current.value) return;
    clock.start();
    attempt.current = scoreEdit(attempt.current, text, target);
    setDraft(text);
    setNote("");
  }
  function accept(e: FormEvent | React.KeyboardEvent<HTMLInputElement>) {
    e.preventDefault();
    if (!active.current || clock.status === "paused" || composing.current || attempt.current.value !== target)
      return;
    if (mode === "sprint" && readClock() >= seconds * 1000) {
      end();
      return;
    }
    const errors = Object.values(attempt.current.errors).reduce((a, b) => a + b, 0);
    const s = tally.current;
    s.words++;
    s.strokes += attempt.current.strokes;
    s.errors += errors;
    s.streak = errors === 0 ? s.streak + 1 : 0;
    if (!errors) s.clean++;
    s.longest = Math.max(s.longest, s.streak);
    setView({ ...s });
    if (mode === "precision" && s.words === 5) {
      end();
      return;
    }
    nextWord();
  }
  function clear() {
    if (window.confirm("Effacer les records de jeu de ce navigateur ?") && clearLocal(prefix)) {
      setRecords({});
      setNote("Records effacés.");
    }
  }
  const best = Number(records[key]) || 0;
  if (phase === "active")
    return (
      <section className="game-console" aria-label="Partie en cours">
        <div className="console-meta">
          <span>
            <Gamepad2 size={17} />
            {mode === "precision" ? "Cinq sans faute" : "Sprint de frappe"}
          </span>
          <b>
            {mode === "sprint"
              ? Math.max(0, Math.ceil(seconds - clock.ms / 1000)) + " s"
              : view.words + 1 + " / 5"}
          </b>
        </div>
        <div className="word-screen">
          <span className="eyebrow">{clock.status === "paused" ? "En pause" : "Mot à taper"}</span>
          <TypedModel id="game-target" text={target} value={draft} />
        </div>
        <form onSubmit={accept}>
          <label className="field-label" htmlFor="game-input">
            Ta frappe
          </label>
          <input
            id="game-input"
            ref={field}
            className="typing-input"
            value={draft}
            maxLength={target.length}
            readOnly={clock.status === "paused"}
            aria-invalid={!target.startsWith(draft)}
            aria-describedby="game-target game-help"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            onKeyDown={(e) => {
              if (e.key === " " && draft === target) accept(e);
            }}
            onCompositionStart={() => {
              composing.current = true;
            }}
            onCompositionEnd={(e) => {
              composing.current = false;
              enter(e.currentTarget.value);
            }}
            onChange={(e) =>
              composing.current ? setDraft(e.currentTarget.value) : enter(e.currentTarget.value)
            }
            onPaste={(e) => {
              e.preventDefault();
              setNote("Tape le mot au clavier.");
            }}
            onDrop={(e) => e.preventDefault()}
          />
          <p className="input-hint" id="game-help" role="status">
            {note ||
              (clock.status === "paused" ? "Partie suspendue." : "Valide chaque mot avec Entrée ou Espace.")}
          </p>
          <div className="learn-controls">
            <button className="button primary" disabled={draft !== target || clock.status === "paused"}>
              Valider le mot
            </button>
            {clock.status === "paused" ? (
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  clock.start();
                  field.current?.focus();
                }}
              >
                <Play size={15} />
                Reprendre
              </button>
            ) : clock.status === "running" ? (
              <button type="button" className="text-button" onClick={clock.pause}>
                <Pause size={15} />
                Pause
              </button>
            ) : null}
            <button
              type="button"
              className="text-button"
              onClick={() => {
                if (window.confirm("Quitter cette partie en cours ?")) {
                  active.current = false;
                  clock.reset();
                  setPhase("ready");
                }
              }}
            >
              Quitter
            </button>
          </div>
        </form>
        <div className="scoreband">
          <span>{view.words} mots validés</span>
          <span>{view.streak} sans faute à la suite</span>
        </div>
      </section>
    );
  if (phase === "ended")
    return (
      <section className="game-result" role="status">
        <Trophy />
        <p className="eyebrow">Partie terminée</p>
        <h2>
          {mode === "precision"
            ? view.clean + " / 5 mots du premier coup"
            : view.words + (view.words === 1 ? " mot validé" : " mots validés")}
        </h2>
        <div className="metric-strip">
          <span>
            Précision
            <b>{view.strokes ? Math.round((100 * (view.strokes - view.errors)) / view.strokes) : 0} %</b>
          </span>
          <span>
            Meilleure série<b>{view.longest} mots</b>
          </span>
          <span>
            Temps actif<b>{duration(mode === "sprint" ? seconds * 1000 : clock.ms)}</b>
          </span>
        </div>
        <p>
          Ton record pour cette formule est de{" "}
          <strong>
            {best} {mode === "precision" ? "points" : "mots"}
          </strong>
          .
        </p>
        <div className="hero-buttons">
          <button className="button primary" onClick={start}>
            Rejouer
          </button>
          <button className="text-button" onClick={() => setPhase("ready")}>
            Changer de défi
          </button>
        </div>
        {note && <p role="status">{note}</p>}
      </section>
    );
  return (
    <section className="game-setup">
      <div className="game-choices">
        <button
          type="button"
          className="game-choice"
          aria-pressed={mode === "precision"}
          onClick={() => setMode("precision")}
        >
          <div className="game-emblem" aria-hidden="true">
            <Crosshair />
            <span className="score-slots">
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
          <strong>Cinq sans faute</strong>
          <span>Un point par mot réussi du premier coup, sur cinq mots.</span>
        </button>
        <button
          type="button"
          className="game-choice"
          aria-pressed={mode === "sprint"}
          onClick={() => setMode("sprint")}
        >
          <div className="game-emblem" aria-hidden="true">
            <Timer />
            <b className="sprint-face">{seconds === 60 ? "01:00" : "00:30"}</b>
          </div>
          <strong>Sprint de frappe</strong>
          <span>Valide un maximum de mots en 30 ou 60 secondes.</span>
        </button>
      </div>
      <div className="game-settings">
        <label>
          Vocabulaire
          <select value={level} onChange={(e) => setLevel(e.target.value as Level)}>
            <option value="classique">Classique</option>
            <option value="accents">Avec accents</option>
          </select>
        </label>
        {mode === "sprint" && (
          <label>
            Durée
            <select value={seconds} onChange={(e) => setSeconds(Number(e.target.value))}>
              <option value={30}>30 secondes</option>
              <option value={60}>60 secondes</option>
            </select>
          </label>
        )}
        <span className="local-record">
          <Trophy size={17} />
          {key in records
            ? "Record · " + best + " " + (mode === "precision" ? "points" : "mots")
            : "Premier essai"}
        </span>
      </div>
      <Button type="button" className="button primary" onClick={start}>
        <Play size={15} /> Lancer le défi
      </Button>
      {mode === "sprint" && (
        <p className="form-note">
          Le chrono démarre à la première frappe et se met en pause si tu quittes l’onglet.
        </p>
      )}
      {Object.keys(records).length > 0 && (
        <button className="text-button local-clear" onClick={clear}>
          Effacer mes records
        </button>
      )}
      {note && <p role="status">{note}</p>}
    </section>
  );
}
export function GameRoom({ knownKeys, collectionOwner }: { knownKeys: string; collectionOwner: string }) {
  const ready = useBrowserReady();
  return (
    <>
      <RiverCrossing key={collectionOwner} knownKeys={knownKeys} collectionOwner={collectionOwner} />
      <section id="autres-defis" className={styles.classics} aria-labelledby="titres-defis">
        <h2 id="titres-defis">Les défis de mots</h2>
        {ready ? <Game /> : <p role="status">Ouverture des défis…</p>}
      </section>
    </>
  );
}
