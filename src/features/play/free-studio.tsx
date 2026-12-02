"use client";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { BookOpen, Check, ChevronDown, Clock3, Pause, Play, Plus, RotateCcw } from "lucide-react";
import {
  emptyAttempt,
  normalizeTyping,
  scoreEdit,
  summarize,
  type Attempt,
} from "@/features/practice/scoring";
import { TypedModel } from "@/features/practice/typed-model";
import { Progress } from "@/components/ui/progress";
import { clearQuickProgress } from "@/features/practice/progress";
import { library, normalizePassage, passageText, type Passage } from "./library";
import { duration, localRead, localWrite, speed, useBrowserReady } from "./local";
import { changePersonal, freePrefix as prefix, loadPersonal, type PassageRevision } from "./personal-store";
import { useClock } from "./use-clock";

type Saved = { attempt: Attempt; elapsed: number; done: boolean; stamp?: string };
function restored(key: string, target: string): Saved {
  const s = localRead<Partial<Saved> | null>(key, null);
  if (
    s?.attempt &&
    typeof s.attempt.value === "string" &&
    s.attempt.value.length <= target.length &&
    Number.isSafeInteger(s.attempt.strokes) &&
    s.attempt.strokes >= 0 &&
    s.attempt.errors &&
    typeof s.attempt.errors === "object" &&
    Object.values(s.attempt.errors).every((n) => Number.isSafeInteger(n) && n >= 0) &&
    typeof s.elapsed === "number" &&
    s.elapsed >= 0
  )
    return {
      attempt: s.attempt,
      elapsed: s.elapsed,
      done: s.done === true && s.attempt.value === target,
      stamp: typeof s.stamp === "string" ? s.stamp : undefined,
    };
  return { attempt: emptyAttempt(), elapsed: 0, done: false };
}
function ReadingDesk({ passage, full, onNext }: { passage: Passage; full: boolean; onNext: () => void }) {
  const target = normalizeTyping(passageText(passage, full));
  const storage = prefix + passage.id + ":" + full + (passage.revision ? "@" + passage.revision : "");
  const [saved] = useState(() => restored(storage, target));
  const [epoch] = useState(() => localRead<string>(prefix + "epoch", "initial"));
  const [value, setValue] = useState(saved.attempt.value);
  const [done, setDone] = useState(saved.done);
  const [accuracy, setAccuracy] = useState(() => summarize(saved.attempt, "entrainement").accuracy);
  const [note, setNote] = useState("");
  const [conflict, setConflict] = useState(false);
  const knownStamp = useRef(saved.stamp);
  const touched = useRef(false);
  const record = useRef(saved.attempt);
  const finished = useRef(saved.done);
  const composing = useRef(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const modelBox = useRef<HTMLDivElement>(null);
  const clock = useClock(saved.elapsed);
  const readTime = clock.read;
  const writeSnapshot = useCallback(
    (reason: "edit" | "passive" | "replace") => {
      if (reason === "passive" && !touched.current) return "unchanged";
      if (
        localRead(prefix + "epoch", "initial") !== epoch ||
        (passage.id.startsWith("perso-") &&
          !loadPersonal().some((p) => p.id === passage.id && p.revision === passage.revision))
      )
        return "removed";
      const disk = localRead<Partial<Saved> | null>(storage, null);
      if (reason !== "replace" && disk?.stamp !== knownStamp.current) return "conflict";
      const stamp = crypto.randomUUID();
      if (
        !localWrite(storage, { attempt: record.current, elapsed: readTime(), done: finished.current, stamp })
      )
        return "unavailable";
      knownStamp.current = stamp;
      touched.current = true;
      return "saved";
    },
    [storage, readTime, epoch, passage.id, passage.revision],
  );
  useEffect(() => {
    const box = modelBox.current;
    const cursor = box?.querySelector(".incorrect, .cursor");
    if (!box || !cursor) return;
    const frame = box.getBoundingClientRect(),
      caret = cursor.getBoundingClientRect();
    if (caret.bottom > frame.bottom - 14) box.scrollTop += caret.bottom - frame.bottom + 28;
    else if (caret.top < frame.top + 6) box.scrollTop += caret.top - frame.top - 15;
  }, [value]);
  useEffect(() => {
    function persist() {
      writeSnapshot("passive");
    }
    window.addEventListener("pagehide", persist);
    const hide = () => {
      if (document.hidden) persist();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("pagehide", persist);
      document.removeEventListener("visibilitychange", hide);
      persist();
    };
  }, [writeSnapshot]);
  function persist(replace = false) {
    const result = writeSnapshot(replace ? "replace" : "edit");
    setConflict(result === "conflict");
    if (result === "removed") setNote("Ce texte ou ses données ont été effacés dans un autre onglet.");
    if (result === "unavailable") setNote("La sauvegarde locale est indisponible dans ce navigateur.");
  }
  function loadLatest() {
    const latest = restored(storage, target);
    record.current = latest.attempt;
    finished.current = latest.done;
    knownStamp.current = latest.stamp;
    touched.current = false;
    setValue(latest.attempt.value);
    setDone(latest.done);
    setAccuracy(summarize(latest.attempt, "entrainement").accuracy);
    clock.reset(latest.elapsed);
    setConflict(false);
    setNote("Dernière version chargée.");
  }
  function enter(raw: string) {
    if (finished.current || clock.status === "paused") return;
    const text = normalizeTyping(raw);
    if (text === record.current.value) return;
    clock.start();
    record.current = scoreEdit(record.current, text, target);
    setValue(text);
    setNote("");
    persist();
  }
  function finish(e: FormEvent) {
    e.preventDefault();
    if (value !== target || composing.current || finished.current) return;
    clock.pause();
    finished.current = true;
    setAccuracy(summarize(record.current, "entrainement").accuracy);
    setDone(true);
    persist();
  }
  function reset() {
    clock.reset();
    record.current = emptyAttempt();
    setValue("");
    finished.current = false;
    setDone(false);
    setNote("");
    persist();
    requestAnimationFrame(() => field.current?.focus());
  }
  const letters = Array.from(target);
  const typed = Array.from(value);
  const matched = letters.findIndex((ch, i) => typed[i] !== ch);
  const correct = matched < 0 ? letters.length : matched;
  return (
    <section className="reading-desk">
      <div className="reader-meta">
        <span>
          <BookOpen size={15} />
          {passage.theme}
        </span>
        <span>{target.split(/\s+/u).length} mots</span>
      </div>
      <h2>{passage.title}</h2>
      {conflict && (
        <div className="draft-conflict" role="status">
          <p>Un autre onglet a modifié ce brouillon. Choisis la version à conserver.</p>
          <button type="button" className="text-button" onClick={loadLatest}>
            Charger la dernière version
          </button>
          <button type="button" className="text-button" onClick={() => persist(true)}>
            Garder ma saisie
          </button>
        </div>
      )}
      {done ? (
        <div className="reader-complete" role="status">
          <Check />
          <h3>Texte terminé.</h3>
          <div className="metric-strip">
            <span>
              Précision<b>{accuracy} %</b>
            </span>
            <span>
              Vitesse<b>{speed(letters.length, clock.ms)} mots/min</b>
            </span>
            <span>
              Temps actif<b>{duration(clock.ms)}</b>
            </span>
          </div>
          <div className="hero-buttons">
            <button onClick={onNext} className="button primary">
              Texte suivant
            </button>
            <button onClick={reset} className="text-button">
              <RotateCcw size={15} /> Recommencer
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={finish}>
          <div className="reading-model" ref={modelBox}>
            <TypedModel id="free-target" text={target} value={value} />
          </div>
          <label className="field-label" htmlFor="free-entry">
            Ta frappe
          </label>
          <textarea
            id="free-entry"
            ref={field}
            className="typing-input"
            rows={3}
            value={value}
            maxLength={target.length}
            readOnly={clock.status === "paused"}
            aria-invalid={!target.startsWith(value)}
            aria-describedby="free-target free-hint"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            autoCapitalize="none"
            onChange={(e) =>
              composing.current ? setValue(e.currentTarget.value) : enter(e.currentTarget.value)
            }
            onCompositionStart={() => {
              composing.current = true;
            }}
            onCompositionEnd={(e) => {
              composing.current = false;
              enter(e.currentTarget.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !composing.current) {
                e.preventDefault();
                if (value === target) finish(e);
              }
            }}
            onPaste={(e) => {
              e.preventDefault();
              setNote("Pour travailler ton geste, saisis le texte au clavier.");
            }}
            onDrop={(e) => e.preventDefault()}
          />
          <p className="input-hint" id="free-hint" role="status">
            {note ||
              (clock.status === "paused"
                ? "Séance en pause. Reprends quand tu es prêt."
                : !target.startsWith(value)
                  ? "Corrige le passage souligné."
                  : "Ton brouillon est conservé sur cet appareil.")}
          </p>
          <div className="reader-time">
            <span>
              <Clock3 size={15} />
              {duration(clock.ms)}
            </span>
            <span>
              {correct} / {letters.length} caractères
            </span>
          </div>
          <Progress
            aria-label="Progression du texte"
            className="workshop-progress"
            value={Math.round((100 * correct) / letters.length)}
          />
          <div className="learn-controls">
            <button className="button primary" disabled={value !== target}>
              Terminer le texte
            </button>
            {clock.status === "running" ? (
              <button
                className="text-button"
                type="button"
                onClick={() => {
                  clock.pause();
                  writeSnapshot("passive");
                }}
              >
                <Pause size={15} />
                Pause
              </button>
            ) : clock.status === "paused" ? (
              <button
                className="button secondary-key"
                type="button"
                onClick={() => {
                  clock.start();
                  field.current?.focus();
                }}
              >
                <Play size={14} />
                Reprendre
              </button>
            ) : null}
            {value && (
              <button
                className="text-button"
                type="button"
                onClick={() => {
                  if (window.confirm("Recommencer ce passage depuis le début ?")) reset();
                }}
              >
                Recommencer
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}
function Studio() {
  const [custom, setCustom] = useState(loadPersonal);
  const [savedSelection] = useState(() =>
    localRead<{ id?: string; full?: boolean } | null>(prefix + "selection", null),
  );
  const [selected, setSelected] = useState(savedSelection?.id ?? library[0].id);
  const [full, setFull] = useState(savedSelection?.full === true);
  const [theme, setTheme] = useState("Tout");
  const [notice, setNotice] = useState("");
  const [generation, setGeneration] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editing, setEditing] = useState<PassageRevision | null>(null);
  const changing = useRef(false);
  const editor = useRef<HTMLDetailsElement>(null);
  const all = [...library, ...custom];
  const visible = all.filter((p) => theme === "Tout" || p.theme === theme);
  const current = all.find((p) => p.id === selected) ?? visible[0] ?? library[0];
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key !== null && event.key !== prefix + "personal" && event.key !== prefix + "epoch") return;
      const list = loadPersonal();
      setCustom(list);
      if (!list.length) setTheme((t) => (t === "Mes textes" ? "Tout" : t));
      if (!event.key || event.key === prefix + "epoch") setGeneration((n) => n + 1);
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function choose(id: string, length = full) {
    setSelected(id);
    setFull(length);
    localWrite(prefix + "selection", { id, full: length });
  }
  function filter(name: string) {
    setTheme(name);
    const first = all.find((p) => name === "Tout" || p.theme === name);
    if (first && name !== "Tout" && current.theme !== name) choose(first.id);
  }
  async function add(e: FormEvent) {
    e.preventDefault();
    if (changing.current) return;
    const text = normalizePassage(body),
      name = title.trim();
    if (!name || !text || text.length > 3000) {
      setNotice("Indique un titre et un passage de 3 000 caractères maximum.");
      return;
    }
    changing.current = true;
    try {
      const result = await changePersonal({
        operation: editing ? "edit" : "add",
        original: editing,
        title: name.slice(0, 80),
        text,
      });
      if (!result.ok) {
        setNotice(result.message);
        return;
      }
      setCustom(result.items);
      setTheme("Mes textes");
      choose(result.item!.id, true);
      setTitle("");
      setBody("");
      setEditing(null);
      if (editor.current) editor.current.open = false;
      setNotice(editing ? "Texte mis à jour." : "Texte ajouté à ta bibliothèque.");
    } finally {
      changing.current = false;
    }
  }
  function editItem() {
    setEditing({ id: current.id, revision: current.revision });
    setTitle(current.title);
    setBody(current.sentences.join(" "));
    if (editor.current) editor.current.open = true;
    requestAnimationFrame(() => document.getElementById("my-title")?.focus());
  }
  async function removeItem() {
    if (!window.confirm("Supprimer ce texte personnel et ses brouillons ?")) return;
    const result = await changePersonal({ operation: "remove", original: current });
    if (!result.ok) {
      setNotice(result.message);
      return;
    }
    setCustom(result.items);
    setEditing(null);
    setTitle("");
    setBody("");
    setTheme("Tout");
    choose(library[0].id, false);
    setNotice("Texte supprimé.");
  }
  async function erase() {
    if (!window.confirm("Effacer les textes personnels et les brouillons du mode Libre sur cet appareil ?"))
      return;
    const result = await changePersonal({ operation: "erase" });
    if (!result.ok) {
      setNotice(result.message);
      return;
    }
    clearQuickProgress();
    setCustom([]);
    setEditing(null);
    setTitle("");
    setBody("");
    setTheme("Tout");
    choose(library[0].id, false);
    setGeneration((n) => n + 1);
    setNotice("Données du mode Libre effacées.");
  }
  return (
    <>
      <div className="free-layout">
        <aside className="shelf">
          <h2>Bibliothèque</h2>
          <label htmlFor="shelf-theme">Catégorie</label>
          <select id="shelf-theme" value={theme} onChange={(e) => filter(e.target.value)}>
            {[
              "Tout",
              "Quotidien",
              "Nature",
              "Création",
              "Technique",
              ...(custom.length ? ["Mes textes"] : []),
            ].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <div className="shelf-items">
            {visible.map((p) => (
              <button
                type="button"
                key={p.id}
                aria-pressed={p.id === current.id}
                onClick={() => choose(p.id)}
              >
                <span>{p.title}</span>
                <small>{p.theme}</small>
              </button>
            ))}
          </div>
          {current.id.startsWith("perso-") && (
            <div className="shelf-tools">
              <button className="text-button" onClick={editItem}>
                Modifier ce texte
              </button>
              <button className="text-button" onClick={removeItem}>
                Supprimer ce texte
              </button>
            </div>
          )}
          <details className="personal-editor" ref={editor}>
            <summary>
              <Plus size={16} /> {editing ? "Modifier mon texte" : "Ajouter mon texte"}{" "}
              <ChevronDown size={14} />
            </summary>
            <form onSubmit={add}>
              <label htmlFor="my-title">Titre</label>
              <input
                id="my-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={80}
                required
              />
              <label htmlFor="my-text">Mon texte</label>
              <textarea
                id="my-text"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={3000}
                rows={4}
                required
              />
              <button className="button secondary-key">
                {editing ? "Enregistrer les modifications" : "Ajouter à la bibliothèque"}
              </button>
              {editing && (
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    setEditing(null);
                    setTitle("");
                    setBody("");
                  }}
                >
                  Annuler
                </button>
              )}
            </form>
          </details>
          <p role="status" className="form-note">
            {notice}
          </p>
        </aside>
        <div className="reading-column">
          <div className="length-choice">
            <span>Longueur</span>
            {[false, true].map((n) => (
              <button
                type="button"
                key={String(n)}
                aria-pressed={full === n}
                onClick={() => choose(current.id, n)}
              >
                {n ? "Intégral" : "Court"}
              </button>
            ))}
          </div>
          <ReadingDesk
            key={[current.id, current.revision, full, generation].join(":")}
            passage={current}
            full={full}
            onNext={() => {
              const list = visible.length > 1 ? visible : all;
              if (visible.length <= 1) setTheme("Tout");
              choose(list[(list.findIndex((x) => x.id === current.id) + 1) % list.length].id);
            }}
          />
        </div>
      </div>
      <button className="text-button local-clear" type="button" onClick={erase}>
        Effacer mes données du mode Libre
      </button>
    </>
  );
}
export function FreeStudio() {
  const ready = useBrowserReady();
  return ready ? <Studio /> : <p role="status">Ouverture de la bibliothèque…</p>;
}
