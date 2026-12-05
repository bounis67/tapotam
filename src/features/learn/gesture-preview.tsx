"use client";
import { useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { KeyboardGuide } from "./keyboard";
import { guidance } from "./keymap";

export function GesturePreview({ demo }: { demo: string }) {
  const [step, setStep] = useState(0);
  const key = demo[step] ?? "f";
  return (
    <div className="gesture-preview">
      <div className="preview-heading">
        <span>Le geste en images</span>
        <span>
          {step + 1} / {demo.length}
        </span>
      </div>
      <KeyboardGuide expected={key} compact />
      <div className="preview-foot">
        <span aria-live="polite">
          <kbd>{key === " " ? "␣" : key.toUpperCase()}</kbd>
          {guidance(key).hint}
        </span>
        <button type="button" onClick={() => setStep((s) => (s + 1) % demo.length)}>
          {step === demo.length - 1 ? (
            <>
              Revoir <RotateCcw size={14} />
            </>
          ) : (
            <>
              Geste suivant <ArrowRight size={14} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
