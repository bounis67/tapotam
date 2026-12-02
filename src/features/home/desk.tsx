"use client";
import { useState } from "react";
import { Keyboard, RotateCcw } from "lucide-react";
const sequences = ["jjff", "fjdf", "dkjf", "jfkd"];
export function DeskDemo() {
  const [round, setRound] = useState(0);
  const [step, setStep] = useState(0);
  const [miss, setMiss] = useState(false);
  const pattern = sequences[round];
  const done = step === pattern.length;
  function hit(letter: string) {
    if (done) return;
    if (letter !== pattern[step]) {
      setMiss(true);
      return;
    }
    setMiss(false);
    setStep(step + 1);
  }
  function replay() {
    setRound((round + 1) % sequences.length);
    setStep(0);
    setMiss(false);
  }
  return (
    <section
      className="desk-stage"
      aria-label="Mini-exercice interactif"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
        const letter = e.key.toLowerCase();
        if (["d", "f", "j", "k"].includes(letter)) {
          e.preventDefault();
          hit(letter);
        }
      }}
    >
      <div className="stage-head">
        <span>
          <Keyboard size={16} /> Essai au clavier
        </span>
        <span>AZERTY</span>
      </div>
      <div className="desk-device">
        <div className="engine-top">
          <b>tapotam</b>
          <span className="vents" aria-hidden="true" />
        </div>
        <div className="desk-screen">
          <div className="screen-line">
            <span>SÉQUENCE</span>
            <span>
              {step} / {pattern.length}
            </span>
          </div>
          <div className="screen-sequence" aria-label={"Suite " + pattern.toUpperCase().split("").join(", ")}>
            {[...pattern].map((k, i) => (
              <span key={i} data-state={i < step ? "ok" : i === step ? "current" : "next"}>
                {k.toUpperCase()}
              </span>
            ))}
          </div>
        </div>
        <div className="desk-keys">
          {["d", "f", "j", "k"].map((letter) => (
            <button
              type="button"
              key={letter}
              data-tone={letter}
              aria-label={"Taper " + letter.toUpperCase()}
              aria-disabled={done}
              onClick={() => hit(letter)}
            >
              {letter.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="engine-bottom">
          <span aria-hidden="true" className="tiny-meter">
            {[0, 1, 2, 3].map((i) => (
              <i key={i} data-lit={i < step} />
            ))}
          </span>
          <button type="button" onClick={replay}>
            <RotateCcw size={13} /> Autre série
          </button>
        </div>
      </div>
      <p className="desk-caption" role="status">
        {done
          ? "Série réussie. Tu peux en essayer une autre."
          : miss
            ? "Cherche la touche " + pattern[step].toUpperCase() + "."
            : "Joue la suite en cliquant ou avec ton clavier."}
      </p>
    </section>
  );
}
