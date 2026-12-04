import { memo, useId } from "react";
import { Hand, Keyboard as KeyboardIcon } from "lucide-react";
import { HandDiagram } from "./hand-diagram";
import { guidance, keycaps } from "./keymap";

export const KeyboardGuide = memo(function KeyboardGuide({
  expected,
  accentReady = false,
  showHands = true,
  onToggleHands,
}: {
  expected: string;
  accentReady?: boolean;
  showHands?: boolean;
  onToggleHands: () => void;
}) {
  const uid = useId();
  const cue = guidance(expected, accentReady);
  return (
    <figure className="gesture-guide">
      <figcaption className="gesture-head">
        <span className="gesture-layout">
          <KeyboardIcon size={16} aria-hidden="true" /> AZERTY français
        </span>
        <span className="gesture-cue">
          <kbd>{cue.label === " " ? "Espace" : cue.label}</kbd>
          <strong>{cue.hint}</strong>
        </span>
        <button type="button" className="hand-switch" aria-pressed={showHands} onClick={onToggleHands}>
          <Hand size={15} aria-hidden="true" />
          {showHands ? "Masquer les mains" : "Afficher les mains"}
        </button>
      </figcaption>
      <svg
        className="gesture-svg"
        viewBox={showHands ? "0 0 744 296" : "0 0 744 214"}
        role="img"
        aria-labelledby={uid + "-title " + uid + "-desc"}
      >
        <title id={uid + "-title"}>Clavier AZERTY{showHands ? " et position des deux mains" : ""}</title>
        <desc id={uid + "-desc"}>
          {cue.label + " · " + cue.hint}. Les doigts gauches reposent sur Q S D F, les droits sur J K L M, et
          les pouces au-dessus de l’espace.
        </desc>
        <rect x="14" y="6" width="716" height="201" rx="13" className="keyboard-case-shadow" />
        <rect x="14" y="3" width="716" height="201" rx="13" className="keyboard-case" />
        {keycaps.map((k) => {
          if (k.id === "enter-tail") return null;
          const primary = cue.presses[0]?.key === k.id,
            modifier = cue.presses[1]?.key === k.id;
          const home = k.id === "f" || k.id === "j";
          return (
            <g
              key={k.id}
              data-key={k.id}
              data-lit={primary ? "primary" : modifier ? "modifier" : undefined}
              className="diagram-cap"
            >
              {k.id === "enter" ? (
                <path
                  d={
                    "M " +
                    (k.x + 3) +
                    " " +
                    k.y +
                    " h " +
                    (k.width - 6) +
                    " q 3 0 3 4 v 64 q 0 3 -3 3 h -" +
                    (k.width - 18) +
                    " q -3 0 -3 -3 v -32 h -9 q -3 0 -3 -3 V " +
                    (k.y + 4) +
                    " q 0 -4 3 -4 Z"
                  }
                />
              ) : (
                <rect x={k.x} y={k.y} width={k.width} height={k.height} rx="4.3" />
              )}
              <text
                x={k.x + 6.5}
                y={k.y + 14.5}
                className={k.legend.length > 1 ? "cap-name cap-small" : "cap-name"}
              >
                {k.legend}
              </text>
              {k.alternate && (
                <text x={k.x + k.width - 5} y={k.y + 12} textAnchor="end" className="cap-alt">
                  {k.alternate}
                </text>
              )}
              {home && (
                <path
                  className="homing-bar"
                  d={"M " + (k.x + k.width * 0.38) + " " + (k.y + k.height - 5) + " h " + k.width * 0.24}
                />
              )}
            </g>
          );
        })}
        {showHands && (
          <>
            <HandDiagram side="left" presses={cue.presses} />
            <HandDiagram side="right" presses={cue.presses} />
            {cue.presses.map((press, i) => {
              const cap = keycaps.find((k) => k.id === press.key);
              return (
                cap && (
                  <text
                    key={cap.id}
                    x={cap.x + 6.5}
                    y={cap.y + 14.5}
                    className={"cap-readout" + (cap.legend.length > 1 ? " cap-small" : "")}
                    data-modifier={i > 0 || undefined}
                    aria-hidden="true"
                  >
                    {cap.legend}
                  </text>
                )
              );
            })}
          </>
        )}
      </svg>
      {showHands && (
        <details className="finger-reference">
          <summary className="gesture-foot">
            <span>
              Main gauche <b>Q S D F</b>
            </span>
            <span>
              Main droite <b>J K L M</b>
            </span>
            <span className="finger-legend-link">Détail des doigts</span>
          </summary>
          <table>
            <caption className="sr-only">Position de repos des dix doigts</caption>
            <thead>
              <tr>
                <th>Doigt</th>
                <th>Main gauche</th>
                <th>Main droite</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Auriculaire", "Q", "M"],
                ["Annulaire", "S", "L"],
                ["Majeur", "D", "K"],
                ["Index", "F", "J"],
                ["Pouce", "Espace", "Espace"],
              ].map(([finger, left, right]) => (
                <tr key={finger}>
                  <th scope="row">{finger}</th>
                  <td>{left}</td>
                  <td>{right}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </figure>
  );
});
