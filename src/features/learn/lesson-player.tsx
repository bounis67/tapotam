"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { beginLesson, type Track } from "./actions";
import { course, type Lesson } from "./curriculum";
import { PassageRunner } from "./passage-runner";

type Started = Awaited<ReturnType<typeof beginLesson>>;
export function LessonPlayer({ lesson, number, track }: { lesson: Lesson; number: number; track: Track }) {
  const [started, setStarted] = useState<Started | null>(null);
  const [retry, setRetry] = useState(0);
  const [skipPrimer, setSkipPrimer] = useState(false);
  const request = useRef<Promise<Started> | null>(null);
  const attempt = useRef("");
  useEffect(() => {
    let visible = true;
    if (!attempt.current) attempt.current = crypto.randomUUID();
    request.current ??= beginLesson(lesson.id, attempt.current, track);
    request.current.then(
      (value) => {
        if (visible) setStarted(value);
      },
      () => {
        if (visible) setStarted({ error: "Le serveur ne répond pas. Tu peux réessayer." });
      },
    );
    return () => {
      visible = false;
    };
  }, [lesson.id, track, retry]);
  if (started && "id" in started)
    return (
      <PassageRunner
        key={started.id}
        run={started}
        lesson={lesson}
        number={number}
        track={track}
        skipPrimer={skipPrimer}
        onRestart={(fresh) => {
          setSkipPrimer(true);
          setStarted(fresh);
        }}
      />
    );
  if (started && "completed" in started) {
    const following = course.find((item) => item.id === started.nextId);
    return (
      <section className="lesson-finish">
        <p className="eyebrow">{lesson.title}</p>
        <h1>Leçon déjà terminée.</h1>
        <p>Ton passage a bien été enregistré.</p>
        <div className="hero-buttons">
          {following && (
            <Link className="button primary" href={"/apprendre/" + following.id}>
              Leçon suivante · {following.title}
            </Link>
          )}
          <Link className="quiet-link" href={"/reviser/" + lesson.id}>
            Réviser cette leçon
          </Link>
        </div>
      </section>
    );
  }
  return (
    <section className="lesson-prepare">
      <p className="eyebrow">
        {track === "learn" ? "Apprentissage" : "Révision"} · Leçon {number}
      </p>
      <h1>{lesson.title}</h1>
      <p>{lesson.gesture}</p>
      {started && "error" in started ? (
        <div role="alert">
          {started.error}{" "}
          <button
            type="button"
            className="text-button"
            onClick={() => {
              request.current = null;
              setStarted(null);
              setRetry((n) => n + 1);
            }}
          >
            Réessayer
          </button>
        </div>
      ) : (
        <p role="status">Préparation de ta ligne de frappe…</p>
      )}
    </section>
  );
}
