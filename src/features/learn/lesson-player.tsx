"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Keyboard, Layers, RotateCcw, Target } from "lucide-react";
import { emptyAttempt, normalizeTyping, scoreEdit } from "@/features/practice/scoring";
import { TypedModel } from "@/features/practice/typed-model";
import { beginLesson, submitSeries, type ActiveLesson, type LessonOutcome } from "./actions";
import type { Lesson } from "./curriculum";
import { KeyboardGuide } from "./keyboard";
import { dateLabel, passMark } from "./schedule";

const phaseNames = ["Repérer", "Enchaîner", "Mettre en pratique"];
export function LessonPlayer({ lesson, number, resume }: { lesson: Lesson; number: number; resume: number }) {
  const [run, setRun] = useState<ActiveLesson | null>(null);
  const [draft, setDraft] = useState("");
  const [outcome, setOutcome] = useState<LessonOutcome | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [guide, setGuide] = useState(true);
  const attempt = useRef(emptyAttempt());
  const composing = useRef(false);
  const lock = useRef(false);
  const identifier = useRef("");
  const field = useRef<HTMLInputElement>(null);
  const summary = useRef<HTMLHeadingElement>(null);
  const target = run?.lines[run.step] ?? "";
  const invalid = !target.startsWith(draft);
  const mismatch = Array.from(target).findIndex((letter, index) => draft[index] !== letter);
  useEffect(() => {
    if (outcome) summary.current?.focus();
    else if (run) field.current?.focus({ preventScroll: true });
  }, [run, outcome]);

  async function begin() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setMessage("");
    try {
      if (!identifier.current) identifier.current = crypto.randomUUID();
      const response = await beginLesson(lesson.id, identifier.current);
      if ("id" in response) setRun(response);
      else setMessage(response.error);
    } catch {
      setMessage("Connexion interrompue. Réessaie pour reprendre ta séance.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function record(raw: string) {
    const text = normalizeTyping(raw);
    setDraft(text);
    attempt.current = scoreEdit(attempt.current, text, target);
  }
  async function validate(e: FormEvent) {
    e.preventDefault();
    if (!run || lock.current || draft !== target || composing.current) return;
    lock.current = true;
    setBusy(true);
    setMessage("");
    try {
      const response = await submitSeries(run.id, run.step, {
        text: attempt.current.value,
        errors: attempt.current.errors,
      });
      if ("error" in response) setMessage(response.error);
      else if ("result" in response) setOutcome(response.result);
      else {
        setDraft("");
        attempt.current = emptyAttempt();
        setRun({ ...run, step: response.step });
      }
    } catch {
      setMessage("La série n’a pas pu être enregistrée. Réessaie avec la même saisie.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  if (outcome) {
    const passed = outcome.accuracy >= passMark;
    return (
      <section className="work-panel learning-result">
        <span className="mode-icon learn-tone">{passed ? <Check /> : <RotateCcw />}</span>
        <p className="eyebrow">{lesson.title}</p>
        <h1 ref={summary} tabIndex={-1}>
          {passed ? "Objectif atteint." : "Geste à reprendre."}
        </h1>
        <dl className="results">
          <div>
            <dt>Précision</dt>
            <dd>{outcome.accuracy} %</dd>
          </div>
          <div>
            <dt>Erreurs corrigées</dt>
            <dd>{outcome.mistakes}</dd>
          </div>
        </dl>
        <p>
          {passed
            ? outcome.nextReview
              ? "Ce geste reviendra le " + dateLabel(outcome.nextReview) + "."
              : "Les trois rappels de cette leçon sont terminés."
            : "La prochaine tentative reprend tes lettres difficiles. Vise " + passMark + " % de précision."}
        </p>
        <Link className="button primary" href="/apprendre">
          Voir mon parcours
        </Link>
      </section>
    );
  }
  return (
    <section className={"work-panel learn-panel" + (run ? " is-running" : "")}>
      <p className="eyebrow">
        {lesson.unit} · Leçon {number}
      </p>
      <h1>{lesson.title}</h1>
      {!run ? (
        <>
          <p className="lesson-goal">
            <Target size={18} /> {lesson.goal}
          </p>
          <p className="lede">{lesson.gesture}</p>
          <KeyboardGuide expected={lesson.keys[0]} placement={number === 1} />
          <div className="lesson-brief">
            <span>
              <Layers /> Repères, enchaînements, mise en pratique
            </span>
            <span>
              <Check /> Objectif de {passMark} %
            </span>
          </div>
          <button type="button" className="button primary" disabled={busy} onClick={begin}>
            {busy ? "Préparation…" : resume ? "Reprendre la série " + (resume + 1) : "Commencer la leçon"}
          </button>
        </>
      ) : (
        <>
          <div className="series-track" aria-label="Étapes de la leçon">
            {run.lines.map((_, i) => (
              <span key={i} data-state={i === run.step ? "current" : i < run.step ? "done" : "later"}>
                {i < run.step ? <Check size={14} /> : <b>{i + 1}</b>}
                {phaseNames[i]}
              </span>
            ))}
          </div>
          <form className={"lesson-exercise" + (guide ? " with-guide" : "")} onSubmit={validate}>
            <div className="lesson-entry">
              <p className="phase-label" role="status">
                Série {run.step + 1} sur {run.lines.length} · {phaseNames[run.step]}
              </p>
              <div className="model">
                <p className="field-label">Texte à recopier</p>
                <TypedModel id="learn-model" text={target} value={draft} />
              </div>
              <label htmlFor="learn-entry" className="field-label">
                Ta frappe
              </label>
              <input
                ref={field}
                id="learn-entry"
                className="typing-input"
                value={draft}
                maxLength={target.length}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={invalid}
                aria-describedby="learn-model learn-hint"
                readOnly={busy}
                onCompositionStart={() => {
                  composing.current = true;
                }}
                onCompositionEnd={(e) => {
                  composing.current = false;
                  record(e.currentTarget.value);
                }}
                onChange={(e) =>
                  composing.current ? setDraft(e.currentTarget.value) : record(e.currentTarget.value)
                }
                onPaste={(e) => {
                  e.preventDefault();
                  setMessage("Tape le modèle pour travailler le geste.");
                }}
                onDrop={(e) => e.preventDefault()}
              />
              <p id="learn-hint" className="input-hint" role="status">
                {invalid
                  ? "Corrige le caractère souligné."
                  : draft === target
                    ? "Série complète. Valide avec Entrée."
                    : "Suis la touche soulignée."}
              </p>
              <div className="learn-controls">
                <button type="submit" className="button primary" disabled={draft !== target || busy}>
                  {busy
                    ? "Enregistrement…"
                    : run.step + 1 === run.lines.length
                      ? "Enregistrer mon bilan"
                      : "Valider la série"}
                </button>
                <button
                  type="button"
                  className="text-button"
                  aria-expanded={guide}
                  onClick={() => setGuide(!guide)}
                >
                  <Keyboard size={16} /> {guide ? "Masquer le clavier" : "Afficher le clavier"}
                </button>
              </div>
            </div>
            {guide && <KeyboardGuide expected={target[mismatch] ?? ""} />}
          </form>
          <p className="checkpoint-note">
            Tu peux quitter après chaque série validée et reprendre depuis ton compte.
          </p>
        </>
      )}
      {message && (
        <p className="form-error" role="alert">
          {message} <Link href="/apprendre">Mon parcours</Link>
        </p>
      )}
    </section>
  );
}
