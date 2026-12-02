"use client";

import Link from "next/link";
import { recommend } from "./lessons";
import { useLastResult } from "./progress";

export function NextSession() {
  const last = useLastResult();
  const exercise = recommend(last ?? null);
  return (
    <section className="feature" aria-labelledby="next-title">
      <div className="feature-copy">
        <p className="eyebrow">Ta prochaine séance</p>
        <h1 id="next-title">{exercise.title}</h1>
        <p className="lede">{exercise.instruction}</p>
        <Link className="button primary" href={"/seance/" + exercise.route}>
          {last ? "Continuer mon parcours" : "Commencer ma séance"}
        </Link>
        {last && <p className="last-score">Dernière précision <strong>{last.accuracy} %</strong></p>}
      </div>
      <figure className="key-plate">
        <figcaption>{exercise.label}</figcaption>
        <div className="key-pair">
          {exercise.keys.map(({ symbol, caption }) => (
            <div className="key-figure" key={symbol}>
              <kbd className={symbol === "F" || symbol === "J" ? "big-key tactile" : "big-key"}>{symbol}</kbd>
              <span>{caption}</span>
            </div>
          ))}
        </div>
      </figure>
    </section>
  );
}
