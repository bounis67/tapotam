import { memo, useId } from "react";
import { Hand, Keyboard as KeyboardIcon } from "lucide-react";
import { HandDiagram } from "./hand-diagram";
import { guidance, keycaps } from "./keymap";

export const KeyboardGuide = memo(function KeyboardGuide({
  expected,
  accentReady = false,
  showHands = true,
  showCue = true,
  compact = false,
  pressed = "",
  onToggleHands,
}: {
  expected: string;
  accentReady?: boolean;
  showHands?: boolean;
  showCue?: boolean;
  compact?: boolean;
  pressed?: string;
  onToggleHands?: () => void;
}) {
  const uid = useId();
  const cue = guidance(expected, accentReady);
  const presses = showCue ? cue.presses : [];
  const physical = pressed ? guidance(pressed).presses[0]?.key : undefined;
  return (
    <figure className={"gesture-guide instrument" + (compact ? " instrument-compact" : "")}>
      {!compact && (
        <figcaption className="gesture-head">
          <span className="gesture-layout">
            <KeyboardIcon size={16} aria-hidden="true" /> AZERTY français
          </span>
          <span className="gesture-cue">
            <kbd>{cue.label === " " ? "Espace" : cue.label}</kbd>
            <strong>{showCue ? cue.hint : "De mémoire"}</strong>
          </span>
          <button type="button" className="hand-switch" aria-pressed={showHands} onClick={onToggleHands}>
            <Hand size={15} aria-hidden="true" />
            {showHands ? "Masquer les mains" : "Afficher les mains"}
          </button>
        </figcaption>
      )}
      <svg
        className="gesture-svg"
        viewBox={showHands ? "0 -13 744 309" : "0 -13 744 228"}
        role="img"
        aria-labelledby={uid + "-title " + uid + "-desc"}
      >
        <title id={uid + "-title"}>{showHands ? "Clavier AZERTY et position des deux mains" : "Clavier AZERTY"}</title>
        <desc id={uid + "-desc"}>
          {showCue ? cue.label + " · " + cue.hint + ". " : ""}Les doigts gauches reposent sur Q S D F, les
          droits sur J K L M, et les pouces au-dessus de l’espace.
        </desc>
        <defs>
          <linearGradient id={uid + "-plate"} x1="0" x2="0.1" y1="0" y2="1">
            <stop stopColor="#406056" />
            <stop offset="1" stopColor="#243e36" />
          </linearGradient>
          <linearGradient id={uid + "-ivory"} x1="0" x2=".2" y1="0" y2="1">
            <stop stopColor="#fffff8" />
            <stop offset=".77" stopColor="#f6f1e0" />
            <stop offset="1" stopColor="#e5deca" />
          </linearGradient>
        </defs>
        <rect x="10" y="-2" width="724" height="212" rx="15" fill="#182e26" />
        <rect
          x="10"
          y="-8"
          width="724"
          height="212"
          rx="15"
          fill={"url(#" + uid + "-plate)"}
          stroke="#243d34"
          strokeWidth="1.5"
        />
        <path d="M25 -5H718" stroke="#a8beac" strokeOpacity=".7" strokeLinecap="round" />
        <rect x="21" y="10" width="702" height="185" rx="7" fill="#182c25" stroke="#829382" />
        {[22, 722].map((x) => (
          <g key={x} aria-hidden="true">
            <circle cx={x} cy="1" r="2.1" fill="#23392e" stroke="#7d9180" strokeWidth=".7" />
            <path d={"M" + (x - 1.1) + " 2l2.2 -1.7"} stroke="#8da08b" strokeWidth=".8" />
          </g>
        ))}
        {keycaps.map((k) => {
          if (k.id === "enter-tail") return null;
          const primary = presses[0]?.key === k.id,
            modifier = presses[1]?.key === k.id;
          const home = k.id === "f" || k.id === "j";
          return (
            <g
              key={k.id}
              data-key={k.id}
              data-lit={primary ? "primary" : modifier ? "modifier" : undefined}
              data-down={physical === k.id || undefined}
              className="diagram-cap"
            >
              <defs>
                {k.id === "enter" ? (
                  <path
                    id={uid + "-k-" + k.row + "-" + k.x}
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
                  <rect
                    id={uid + "-k-" + k.row + "-" + k.x}
                    x={k.x}
                    y={k.y}
                    width={k.width}
                    height={k.height}
                    rx="4.3"
                  />
                )}
              </defs>
              <use
                href={"#" + uid + "-k-" + k.row + "-" + k.x}
                className="key-skirt"
                transform="translate(0 3)"
              />
              <g className="key-surface">
                <use
                  href={"#" + uid + "-k-" + k.row + "-" + k.x}
                  className="key-top"
                  fill={k.id === "enter" ? "url(#" + uid + "-ivory)" : "#d7d1bd"}
                />
                {k.id !== "enter" && (
                  <rect
                    x={k.x + 2.7}
                    y={k.y + 1.6}
                    width={k.width - 5.4}
                    height={k.height - 6}
                    rx="3.5"
                    className="key-dish"
                    fill={"url(#" + uid + "-ivory)"}
                  />
                )}
                <text
                  x={
                    k.legend.length === 1 && !k.alternate && k.id !== "enter" ? k.x + k.width / 2 : k.x + 6.5
                  }
                  y={k.y + (k.legend.length === 1 && !k.alternate && k.id !== "enter" ? 21 : 15)}
                  textAnchor={k.legend.length === 1 && !k.alternate && k.id !== "enter" ? "middle" : "start"}
                  className={k.legend.length > 1 ? "cap-name cap-small" : "cap-name"}
                  opacity={showHands && (primary || modifier) ? 0 : 1}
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
            </g>
          );
        })}
        {showHands && (
          <>
            <HandDiagram side="left" presses={presses} />
            <HandDiagram side="right" presses={presses} />
            {presses.map((press, i) => {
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
      {showHands && !compact && (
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
