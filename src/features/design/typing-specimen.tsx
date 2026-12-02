"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { lessons, type Mode } from "@/features/practice/lessons";
import { emptyAttempt, scoreEdit, summarize } from "@/features/practice/scoring";

export function TypingSpecimen({ mode = "echauffement", short = false }: { mode?: Mode; short?: boolean }) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const composing = useRef(false);
  const [showHint, setShowHint] = useState(false);
  const [draft, setDraft] = useState("");
  const [attempt, setAttempt] = useState(emptyAttempt);
  const lesson = lessons[mode];
  const target = short ? "fj jf" : lesson.text;
  const matching = Array.from(target).findIndex((character, i) => draft[i] !== character);
  const matched = matching === -1 ? target.length : matching;
  const done = draft === target && attempt.value === target;
  const invalid = !target.startsWith(draft);
  const percent = Math.round(100 * matched / target.length);

  function update(text: string) {
    const normalized = text.normalize("NFC");
    setDraft(normalized);
    setAttempt((previous) => scoreEdit(previous, normalized, target));
  }

  function reset() {
    setDraft("");
    setAttempt(emptyAttempt());
    inputRef.current?.focus();
  }

  return (
    <div className="typing-specimen">
      <div className="type-model">
        <span className="guide-label">Texte à recopier</span>
        <p id={id + "-model"}><span className="sr-only">{target}</span><span aria-hidden="true">{Array.from(target).map((character, i) => {
          let state = "";
          if (i < draft.length) state = draft[i] === character ? "is-correct" : "is-wrong";
          else if (i === draft.length) state = "is-current";
          return <span className={state} key={i}>{character}</span>;
        })}</span></p>
      </div>
      <label className="demo-field-label" htmlFor={id}>Ta frappe</label>
      <Input id={id} ref={inputRef} className="spec-input" value={draft} maxLength={target.length}
        readOnly={done} aria-invalid={invalid} aria-describedby={id + "-model " + id + "-feedback"}
        autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} placeholder="Tape le modèle ici…"
        onCompositionStart={() => { composing.current = true; }}
        onCompositionEnd={(event) => { composing.current = false; update(event.currentTarget.value); }}
        onChange={(event) => {
          if (composing.current) setDraft(event.currentTarget.value);
          else update(event.currentTarget.value);
        }} />
      <p className={"demo-feedback " + (invalid ? "error-text" : "")} id={id + "-feedback"} role="status">
        {done ? <><Check size={16} /> Essai réussi · {summarize(attempt, mode).accuracy} % de précision</>
          : invalid ? "Corrige le caractère souligné dans le modèle."
          : "Le curseur souligne la prochaine touche."}
      </p>
      <div className="progress-caption"><span>Progression</span><span>{percent} %</span></div>
      <Progress value={percent} aria-label="Progression de l’essai" className="spec-progress" />
      <div className="specimen-options">
        <label className="switch-label" htmlFor={id + "-hint"}>
          <Switch id={id + "-hint"} className="spec-switch" checked={showHint} onCheckedChange={setShowHint} /> Repères
        </label>
        <Button type="button" variant="ghost" size="sm" onClick={reset}><RotateCcw /> Réinitialiser</Button>
      </div>
      {showHint && <p className="hint-panel">{lesson.instruction}</p>}
    </div>
  );
}

export function SessionDialog({ mode = "echauffement", children, className = "", disabled = false }: {
  mode?: Mode; children: ReactNode; className?: string; disabled?: boolean;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild><Button type="button" disabled={disabled} className={"cta-key " + className}>{children}</Button></DialogTrigger>
      <DialogContent className="spec-dialog">
        <DialogHeader>
          <p className="guide-label">Séance d’essai</p>
          <DialogTitle className="dialog-heading">{lessons[mode].title}</DialogTitle>
          <DialogDescription>Entraîne-toi ici. Le résultat de cet essai reste dans la démonstration.</DialogDescription>
        </DialogHeader>
        <TypingSpecimen mode={mode} />
      </DialogContent>
    </Dialog>
  );
}
