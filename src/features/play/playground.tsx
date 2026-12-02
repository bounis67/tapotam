"use client";

import { useRef, useState, type FormEvent } from "react";
import { emptyAttempt, scoreEdit } from "@/features/practice/scoring";
import { TypedModel } from "@/features/practice/typed-model";

const texts = [
  "Une plume se pose sur le clavier.",
  "À la fenêtre, Zoé écoute la pluie.",
  "Le train part à huit heures, quai numéro trois.",
  "Entre deux phrases, je laisse mes mains se reposer.",
  "Où sont les clés ? Elles brillent sur la table.",
  "Une étoile traverse la nuit, puis disparaît.",
];
const words = ["touche", "hippo", "clavier", "sauge", "tempo", "plume", "corail", "rythme", "index", "nuage", "rivière", "mélodie"];

function drawWords() {
  const pool = [...words];
  return Array.from({ length: 5 }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
}

export function Playground({ game = false }: { game?: boolean }) {
  const [lines, setLines] = useState<string[]>(game ? [] : [texts[0]]);
  const [textIndex, setTextIndex] = useState(0);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState("");
  const [done, setDone] = useState(false);
  const [clean, setClean] = useState(0);
  const [total, setTotal] = useState({ strokes: 0, errors: 0 });
  const attempt = useRef(emptyAttempt());
  const composing = useRef(false);
  const field = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState("");
  const target = lines[index] ?? "";
  const bad = !target.startsWith(draft);

  function reset(next: string[]) {
    setLines(next); setIndex(0); setDraft(""); setClean(0); setTotal({ strokes: 0, errors: 0 });
    setDone(false); setNotice(""); attempt.current = emptyAttempt();
    requestAnimationFrame(() => field.current?.focus());
  }
  function nextText() {
    const next = (textIndex + 1) % texts.length;
    setTextIndex(next); reset([texts[next]]);
  }
  function enter(raw: string) {
    const value = raw.normalize("NFC");
    setDraft(value); setNotice(""); attempt.current = scoreEdit(attempt.current, value, target);
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (draft !== target || composing.current || done) return;
    const errors = Object.values(attempt.current.errors).reduce((a, b) => a + b, 0);
    setTotal({ strokes: total.strokes + attempt.current.strokes, errors: total.errors + errors });
    if (!errors) setClean(clean + 1);
    if (index + 1 === lines.length) { setDone(true); return; }
    attempt.current = emptyAttempt(); setIndex(index + 1); setDraft(""); setNotice(""); field.current?.focus();
  }
  return <section className={"work-panel play-panel " + (game ? "game-panel" : "")}>
    <p className="eyebrow">{game ? "Mode jeu" : "Mode libre"}</p>
    <h1>{game ? "Le défi des cinq mots." : "Frappe libre."}</h1>
    <p className="lede">{game ? "Tape cinq mots tirés au sort. Chaque mot réussi du premier coup te rapporte un point." : "Recopie une phrase, corrige-la et passe à un autre texte quand tu veux."}</p>
    {!lines.length ? <button className="button primary" type="button" onClick={() => reset(drawWords())}>Lancer le défi</button> :
      done ? <div className="play-result" role="status">
        <h2>{game ? clean + " / 5 mots du premier coup" : "Texte terminé."}</h2>
        <p>{Math.round(100 * (total.strokes - total.errors) / Math.max(1, total.strokes))} % de précision · {total.errors} erreur{total.errors === 1 ? "" : "s"}</p>
        <button type="button" className="button primary" onClick={game ? () => reset(drawWords()) : nextText}>{game ? "Rejouer" : "Autre texte"}</button>
      </div> : <form onSubmit={submit}>
        {game && <p className="phase-label" role="status">Mot {index + 1} sur 5 · {clean} point{clean === 1 ? "" : "s"}</p>}
        <div className="model"><p className="field-label">{game ? "Mot à taper" : "Texte à recopier"}</p>
          <TypedModel id="play-model" text={target} value={draft} />
        </div>
        <label className="field-label" htmlFor="play-entry">Ta frappe</label>
        <input ref={field} id="play-entry" className="typing-input" value={draft} maxLength={target.length}
          aria-invalid={bad} aria-describedby="play-model play-hint" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false}
          onCompositionStart={() => { composing.current = true; }}
          onCompositionEnd={(e) => { composing.current = false; enter(e.currentTarget.value); }}
          onChange={(e) => composing.current ? setDraft(e.currentTarget.value) : enter(e.currentTarget.value)}
          onPaste={(e) => { e.preventDefault(); setNotice("Tape les caractères pour mesurer ta précision."); }} onDrop={(e) => e.preventDefault()} />
        <p className="input-hint" id="play-hint" role="status">{notice || (bad ? "Corrige les caractères soulignés." : "Valide avec Entrée après la dernière lettre.")}</p>
        <div className="learn-controls">
          <button type="submit" className="button primary" disabled={draft !== target}>{game ? "Valider le mot" : "Terminer le texte"}</button>
          {!game && <button type="button" className="text-button" onClick={nextText}>Changer de texte</button>}
        </div>
      </form>}
  </section>;
}
