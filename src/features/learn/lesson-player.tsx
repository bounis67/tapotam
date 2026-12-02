"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { emptyAttempt, scoreEdit } from "@/features/practice/scoring";
import { TypedModel } from "@/features/practice/typed-model";
import { beginLesson, finishLesson, type LessonOutcome } from "./actions";
import type { Lesson } from "./curriculum";
import type { LineReport } from "./grading";
import { KeyboardGuide } from "./keyboard";
import { dateLabel, passMark } from "./schedule";

type Run = { id: string; lines: [string, string] };

export function LessonPlayer({ lesson, number }: { lesson: Lesson; number: number }) {
  const [run, setRun] = useState<Run | null>(null);
  const [first, setFirst] = useState<LineReport | null>(null);
  const [draft, setDraft] = useState("");
  const [outcome, setOutcome] = useState<LessonOutcome | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [guide, setGuide] = useState(true);
  const attempt = useRef(emptyAttempt());
  const composing = useRef(false);
  const identifier = useRef("");
  const field = useRef<HTMLInputElement>(null);
  const summary = useRef<HTMLHeadingElement>(null);
  const target = run?.lines[first ? 1 : 0] ?? "";
  const invalid = !target.startsWith(draft);
  const mismatch = Array.from(target).findIndex((letter, index) => draft[index] !== letter);

  useEffect(() => {
    if (outcome) summary.current?.focus();
    else if (run) field.current?.focus({ preventScroll: true });
  }, [run, first, outcome]);

  async function begin() {
    setBusy(true); setMessage("");
    try {
      if (!identifier.current) identifier.current = crypto.randomUUID();
      const response = await beginLesson(lesson.id, identifier.current);
      if ("id" in response && response.id) setRun({ id: response.id, lines: response.lines });
      else setMessage(response.error ?? "Impossible de démarrer la séance.");
    } catch { setMessage("Le serveur est indisponible. Tu peux réessayer."); }
    finally { setBusy(false); }
  }

  function record(raw: string) {
    const text = raw.normalize("NFC");
    setDraft(text);
    attempt.current = scoreEdit(attempt.current, text, target);
  }

  async function validate(event: FormEvent) {
    event.preventDefault();
    if (!run || busy || draft !== target || composing.current) return;
    const current = { text: attempt.current.value, errors: attempt.current.errors };
    if (!first) {
      setFirst(current); setDraft(""); setMessage(""); attempt.current = emptyAttempt();
      return;
    }
    setBusy(true); setMessage("");
    try {
      const response = await finishLesson(run.id, [first, current]);
      if ("result" in response) setOutcome(response.result); else setMessage(response.error);
    } catch { setMessage("Le bilan n’a pas pu être enregistré. Tu peux réessayer avec la même saisie."); }
    finally { setBusy(false); }
  }

  if (outcome) {
    const passed = outcome.accuracy >= passMark;
    return (
      <section className="work-panel learning-result">
        <p className="eyebrow">{lesson.title}</p>
        <h1 ref={summary} tabIndex={-1}>{passed ? "Objectif atteint." : "Geste à reprendre."}</h1>
        <dl className="results">
          <div><dt>Précision</dt><dd>{outcome.accuracy} %</dd></div>
          <div><dt>Erreurs corrigées</dt><dd>{outcome.mistakes}</dd></div>
        </dl>
        <p className="follow-up">{passed ? (outcome.nextReview ? "Prochaine révision le " + dateLabel(outcome.nextReview) + "." : "Les trois rappels de cette leçon sont terminés.")
          : "Reprends les deux séries. L’objectif est de " + passMark + " % de précision."}</p>
        <Link href="/apprendre" className="button primary">Voir mon parcours</Link>
      </section>
    );
  }
  return (
    <section className={"work-panel learn-panel" + (run ? " is-running" : "")}>
      <p className="eyebrow">{lesson.unit} · Leçon {number}</p>
      <h1>{lesson.title}</h1>
      {!run ? <>
        <p className="lede">{lesson.gesture}</p>
        <KeyboardGuide expected={lesson.keys[0]} placement={number === 1} />
        <p className="form-note">Deux séries à ton rythme. Les frappes servent à mesurer ta précision. Le placement des doigts se vérifie avec le guide.</p>
        <button type="button" className="button primary" disabled={busy} onClick={begin}>{busy ? "Préparation…" : "Commencer la leçon"}</button>
      </> : <form onSubmit={validate} className={"lesson-exercise" + (guide ? " with-guide" : "")}>
        <div className="lesson-entry">
        <p className="phase-label" role="status">{first ? "Série 2 sur 2 · Enchaîner" : "Série 1 sur 2 · Prendre ses repères"}</p>
        <div className="model">
          <p className="field-label">Texte à recopier</p>
          <TypedModel id="learn-model" text={target} value={draft} />
        </div>
        <label htmlFor="learn-entry" className="field-label">Ta frappe</label>
        <input ref={field} id="learn-entry" className="typing-input" value={draft} maxLength={target.length}
          autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} aria-invalid={invalid}
          aria-describedby="learn-model learn-hint" readOnly={busy}
          onCompositionStart={() => { composing.current = true; }}
          onCompositionEnd={(e) => { composing.current = false; record(e.currentTarget.value); }}
          onChange={(e) => composing.current ? setDraft(e.currentTarget.value) : record(e.currentTarget.value)}
          onPaste={(e) => { e.preventDefault(); setMessage("Saisis le modèle au clavier pour mesurer ta précision."); }}
          onDrop={(e) => e.preventDefault()} />
        <p id="learn-hint" className="input-hint" role="status">{invalid ? "Corrige le caractère souligné." : draft === target ? "Série complète. Tu peux valider avec Entrée." : "Suis la touche soulignée."}</p>
        <div className="learn-controls">
          <button type="submit" className="button primary" disabled={draft !== target || busy}>{busy ? "Enregistrement…" : first ? "Enregistrer mon bilan" : "Passer à la série suivante"}</button>
          <button type="button" className="text-button" aria-expanded={guide} onClick={() => setGuide(!guide)}>{guide ? "Masquer le clavier" : "Afficher le clavier"}</button>
        </div>
        </div>
        {guide && <KeyboardGuide expected={target[mismatch] ?? ""} />}
      </form>}
      {message && <p className="form-error" role="alert">{message} <Link href="/apprendre">Mon parcours</Link></p>}
    </section>
  );
}
