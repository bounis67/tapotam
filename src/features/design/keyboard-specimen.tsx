"use client";

import { useState } from "react";
import { Keyboard } from "lucide-react";

const rows = ["AZERTYUIOP", "QSDFGHJKLM", "WXCVBN,;:!"];

export function KeyboardSpecimen() {
  const [selected, setSelected] = useState<"F" | "J">("F");
  return (
    <figure className="spec-plate">
      <div className="plate-label"><Keyboard size={16} aria-hidden="true" /> Clavier AZERTY</div>
      <div className="keyboard-stage">
        <div className="hardware" role="group" aria-label="Explorer les repères F et J"
          onKeyDown={(event) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            const key = event.key.toUpperCase();
            if (key === "F" || key === "J") setSelected(key);
          }}>
          <div className="hardware-brand" aria-hidden="true"><b>tapotam</b><i /></div>
          {rows.map((row) => (
            <div className="hardware-row" key={row}>
              {Array.from(row).map((letter) =>
                letter === "F" || letter === "J" ? (
                  <button type="button" className="hardware-key home-key" key={letter}
                    aria-label={"Repère " + letter} aria-pressed={selected === letter}
                    onClick={() => setSelected(letter)}>{letter}</button>
                ) : <span aria-hidden="true" className="hardware-key" key={letter}>{letter}</span>
              )}
            </div>
          ))}
          <div aria-hidden="true" className="hardware-bottom">
            <span className="hardware-key">ctrl</span><span className="hardware-key">alt</span>
            <span className="hardware-key spacebar"></span>
            <span className="hardware-key">alt</span><span className="hardware-key return-key">↵</span>
          </div>
        </div>
      </div>
      <figcaption className="plate-caption">
        <span className="plate-dot" aria-hidden="true" />
        <span aria-live="polite"><b>{selected}</b> · {selected === "F" ? "Index gauche" : "Index droit"}</span>
        <span className="plate-hint">Sélectionne F ou J</span>
      </figcaption>
    </figure>
  );
}
