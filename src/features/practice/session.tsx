"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { lessons, recommend, type Exercise, type Result, type SessionRoute } from "./lessons";
import { saveResult, useLastResult } from "./progress";
import { emptyAttempt, scoreEdit, summarize } from "./scoring";

export function PracticeRoute({ route }: { route: SessionRoute }) {
  const last = useLastResult();
  if (route === "revision" && last === undefined) {
    return <p role="status">Préparation de ta révision…</p>;
  }
  const lesson = route === "revision" ? recommend(last ?? null) : lessons[route];
  return <Practice initialExercise={lesson} />;
}

function Practice({ initialExercise }: { initialExercise: Exercise }) {
  // A result saved in another tab must not change the text in an active session.
  const [exercise] = useState(initialExercise);
  const [value, setValue] = useState("");
  const [notice, setNotice] = useState("");
  const [outcome, setOutcome] = useState<{ result: Result; saved: boolean } | null>(null);
  const attempt = useRef(emptyAttempt());
  const composing = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const target = exercise.text;

  useEffect(() => {
    if (outcome) summaryRef.current?.focus();
    else if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus({ preventScroll: true });
  }, [outcome]);

  function record(raw: string) {
    const text = raw.normalize("NFC");
    if (text === attempt.current.value) return;
    attempt.current = scoreEdit(attempt.current, text, target);
    setNotice("");
    if (text === target) {
      const result = summarize(attempt.current, exercise.mode);
      setOutcome({ result, saved: saveResult(result) });
    }
  }

  if (outcome) {
    const { result, saved } = outcome;
    return (
      <section className="work-panel summary-panel">
        <p className="eyebrow">{exercise.label}</p>
        <h1 ref={summaryRef} tabIndex={-1}>Séance terminée.</h1>
        <dl className="results">
          <div><dt>Précision</dt><dd>{result.accuracy} %</dd></div>
          <div><dt>Erreurs corrigées</dt><dd>{result.mistakes}</dd></div>
        </dl>
        <p className="follow-up">Prochaine séance <strong>{recommend(result).title}</strong></p>
        <Link className="button primary" href="/">Retrouver mon parcours</Link>
        <p className="storage-note">
          {saved ? "Ton résultat est enregistré dans ce navigateur." : "Le stockage est indisponible. Ton résultat reste en mémoire dans cet onglet."}
        </p>
      </section>
    );
  }

  const incorrect = value.length > 0 && !target.startsWith(value.normalize("NFC"));
  return (
    <>
      <Link className="back-link" href="/">Retour à l’atelier</Link>
      <section className="work-panel" aria-labelledby="exercise-title">
        <p className="eyebrow">{exercise.label}</p>
        <h1 id="exercise-title">{exercise.title}</h1>
        <p className="lede">{exercise.instruction}</p>
        <div className="model">
          <p className="field-label">Texte à recopier</p>
          <p id="modele" className="typed-model">
            <span className="sr-only">{target}</span>
            <span aria-hidden="true">{Array.from(target).map((letter, index) => {
              const status = index >= value.length ? (index === value.length ? "cursor" : "") :
                (value[index] === letter ? "correct" : "incorrect");
              return <span key={index} className={status}>{letter}</span>;
            })}</span>
          </p>
        </div>
        <label className="field-label" htmlFor="frappe">Ta frappe</label>
        <input ref={inputRef} id="frappe" className="typing-input" type="text" lang="fr"
          value={value} maxLength={target.length} autoCorrect="off" autoCapitalize="none"
          autoComplete="off" spellCheck={false} aria-invalid={incorrect}
          aria-describedby="modele aide-frappe" placeholder="Tape le texte ici…"
          onCompositionStart={() => { composing.current = true; }}
          onCompositionEnd={(event) => {
            composing.current = false;
            const text = event.currentTarget.value.normalize("NFC");
            setValue(text);
            record(text);
          }}
          onChange={(event) => {
            const text = event.currentTarget.value;
            setValue(text);
            if (!composing.current) record(text);
          }}
          onPaste={(event) => {
            event.preventDefault();
            setNotice("Saisis le texte au clavier pour mesurer ta précision.");
          }}
        />
        <p id="aide-frappe" role="status" className="input-hint">
          {notice || (incorrect ? "Corrige les caractères soulignés pour terminer." : "La séance se termine quand les deux textes correspondent.")}
        </p>
      </section>
    </>
  );
}
