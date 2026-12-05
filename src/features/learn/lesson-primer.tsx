"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { normalizeTyping } from "@/features/practice/scoring";
import { lessonDemo, type Lesson } from "./curriculum";
import { KeyboardGuide } from "./keyboard";
import { guidance, isDeadLetter } from "./keymap";
import { mistakeSound } from "./audio";

export const nameKey = (key: string) => (key === " " ? "Espace" : key.toLocaleUpperCase("fr"));

export function LessonPrimer({
  lesson,
  number,
  resume,
  sound,
  onSound,
  onStart,
}: {
  lesson: Lesson;
  number: number;
  resume: boolean;
  sound: boolean;
  onSound: () => void;
  onStart: () => void;
}) {
  const demo = lessonDemo(lesson);
  const [step, setStep] = useState(0);
  const [wrong, setWrong] = useState("");
  const [accent, setAccent] = useState(false);
  const [hands, setHands] = useState(true);
  const capture = useRef<HTMLInputElement>(null);
  const composing = useRef(false);
  const done = step === demo.length;
  const key = demo[step] ?? "";
  useEffect(() => {
    if (window.matchMedia("(pointer:fine)").matches) capture.current?.focus({ preventScroll: true });
  }, []);
  function read(input: HTMLInputElement) {
    const letters = normalizeTyping(input.value);
    input.value = "";
    let position = step;
    let miss = "";
    for (const letter of letters) {
      if (position === demo.length) break;
      if (letter === demo[position]) {
        position++;
        miss = "";
      } else {
        miss = letter;
        mistakeSound(sound);
      }
    }
    setWrong(miss);
    setStep(position);
    setAccent(false);
  }
  return (
    <section className="lesson-intro" aria-labelledby="primer-title">
      <div className="primer-titlebar">
        <p className="work-kicker">Leçon {number} · Le geste</p>
        <button className="tool-key" onClick={onSound} aria-pressed={sound}>
          {sound ? <Volume2 /> : <VolumeX />} Son {sound ? "activé" : "coupé"}
        </button>
      </div>
      <h1 id="primer-title">{lesson.title}</h1>
      <p className="primer-goal">{lesson.goal}</p>
      <div className="primer-sheet">
        <div className="primer-instructions">
          <p className="work-kicker">Avant de taper</p>
          <h2>{number === 1 ? "Trouve les deux reliefs." : "Essaie le mouvement."}</h2>
          <p>
            {number === 1
              ? "Pose les index sur F et J, les autres doigts sur Q S D et K L M, et un pouce sur la barre d’espace. Lève les yeux vers la ligne."
              : lesson.gesture}
          </p>
          <div className={"primer-trial" + (wrong ? " primer-wrong" : "")}>
            <div className="trial-keys" aria-hidden="true">
              {Array.from(demo).map((k, i) => (
                <kbd key={i} data-state={i < step ? "past" : i === step ? "current" : "next"}>
                  {k === " " ? "␣" : k.toUpperCase()}
                </kbd>
              ))}
            </div>
            <input
              ref={capture}
              aria-label="Essai guidé"
              autoCapitalize="none"
              inputMode="text"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              readOnly={done}
              onKeyDown={(e) => {
                if (e.key === "Dead" && isDeadLetter(key)) setAccent(true);
              }}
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
              onPaste={(e) => e.preventDefault()}
            />
          </div>
          <p className="trial-feedback" role="status">
            {done ? (
              <>
                <Check size={16} /> Geste essayé. À toi de l’enchaîner.
              </>
            ) : wrong ? (
              nameKey(wrong) + " tapé. Essaie " + nameKey(key) + "."
            ) : (
              "Tape " + nameKey(key) + " · " + guidance(key, accent).hint + "."
            )}
          </p>
          <div className="primer-actions">
            <button className={done || resume ? "button primary" : "tool-key"} onClick={onStart}>
              {resume ? "Reprendre le passage" : done ? "Commencer le passage" : "Passer le tuto"}{" "}
              <ArrowRight size={16} />
            </button>
            {done && (
              <button
                className="tool-key"
                onClick={() => {
                  setStep(0);
                  setWrong("");
                  capture.current?.focus();
                }}
              >
                <RotateCcw /> Réessayer le geste
              </button>
            )}
          </div>
        </div>
        <KeyboardGuide
          expected={key || demo[0]}
          accentReady={accent}
          showHands={hands}
          onToggleHands={() => {
            setHands(!hands);
            capture.current?.focus({ preventScroll: true });
          }}
        />
      </div>
    </section>
  );
}
