"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, Check, Flower2, Keyboard, MapPin, RotateCcw, Waves } from "lucide-react";
import { localRead, localWrite, useBrowserReady } from "./local";
import { crossStone, keyLegend, nextRiverPath, riverRoutes, stoneCount, type Crossing } from "./river-rules";
import { RiverScene, WaterLily } from "./river-scene";
import styles from "./river.module.css";

const collectionEvent = "tapotam:nenuphar";
function subscribeCollection(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(collectionEvent, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(collectionEvent, update);
  };
}
const emptyCollection = () => 0;
const initialGame: Crossing = { path: "", position: 0, missed: [], wrong: "" };

export function RiverCrossing({
  knownKeys,
  collectionOwner,
}: {
  knownKeys: string;
  collectionOwner: string;
}) {
  const ready = useBrowserReady();
  const storageKey = "tapotam:herbier:v1:" + collectionOwner + ":";
  const stored = useSyncExternalStore(
    subscribeCollection,
    () =>
      riverRoutes.reduce((mask, _, i) => {
        return localRead<unknown>(storageKey + i, false) === true ? mask | (1 << i) : mask;
      }, 0),
    emptyCollection,
  );
  const [collected, setCollected] = useState(0);
  const collection = stored | collected;
  const count = riverRoutes.filter((_, i) => collection & (1 << i)).length;
  const firstMissing = riverRoutes.findIndex((_, i) => !(collection & (1 << i)));
  const [phase, setPhase] = useState<"ready" | "playing" | "won">("ready");
  const [game, setGame] = useState<Crossing>(initialGame);
  const [route, setRoute] = useState(0);
  const [reward, setReward] = useState("");
  const [pasteNote, setPasteNote] = useState(false);
  const active = useRef(false);
  const latest = useRef(initialGame);
  const composing = useRef(false);
  const field = useRef<HTMLInputElement>(null);
  const firstStart = useRef<HTMLButtonElement>(null);
  const replay = useRef<HTMLButtonElement>(null);
  const playing = phase === "playing";
  const won = phase === "won";
  const shownRoute = phase === "ready" && firstMissing >= 0 ? firstMissing : route;
  const previewKeys = [...knownKeys].slice(0, 4);
  const preview = Array.from({ length: stoneCount }, (_, i) => previewKeys[i % previewKeys.length]).join("");
  const path = phase === "ready" ? preview : game.path;
  const position = phase === "ready" ? 0 : game.position;
  const next = path[position] ?? "";
  const choices = [...knownKeys].filter((letter) => path.includes(letter));

  function start() {
    const replayRoute = game.path ? (route + 1) % riverRoutes.length : route;
    const newRoute = firstMissing >= 0 ? firstMissing : replayRoute;
    const fresh = { ...initialGame, path: nextRiverPath(knownKeys, latest.current.path) };
    latest.current = fresh;
    active.current = true;
    composing.current = false;
    setGame(fresh);
    setRoute(newRoute);
    setPasteNote(false);
    setPhase("playing");
    requestAnimationFrame(() => field.current?.focus({ preventScroll: true }));
  }

  function returnToBank() {
    active.current = false;
    setPhase("ready");
    requestAnimationFrame(() => firstStart.current?.focus({ preventScroll: true }));
  }

  function enter(text: string) {
    if (!active.current || !text) return;
    setPasteNote(false);
    const result = crossStone(latest.current, text);
    latest.current = result;
    setGame(result);
    if (result.position === result.path.length) {
      active.current = false;
      const already = Boolean(collection & (1 << route));
      const kept = localWrite(storageKey + route, true);
      setCollected((mask) => mask | (1 << route));
      window.dispatchEvent(new Event(collectionEvent));
      const newFlower = kept ? "Une nouvelle fleur dans ton herbier !" : "Ta fleur reste dans cet onglet.";
      setReward(already ? "Cette fleur figure déjà dans ton herbier." : newFlower);
      setPhase("won");
      requestAnimationFrame(() => replay.current?.focus({ preventScroll: true }));
    }
  }

  return (
    <div className={styles.exhibit}>
      <section className={styles.board} aria-label="Jeu de la traversée" data-crossing-position={position}>
        <div className={styles.stage}>
          <div className={styles.stageBar}>
            <span>
              <MapPin size={16} aria-hidden="true" />
              {riverRoutes[shownRoute].place}
            </span>
            <span>
              <Waves size={16} aria-hidden="true" />
              {position} / {stoneCount} sauts
            </span>
          </div>
          <RiverScene
            path={path}
            position={position}
            variant={shownRoute}
            playing={playing}
            wrong={playing && !!game.wrong}
            complete={won}
          />
        </div>
        <div className={styles.controls}>
          {phase === "ready" && (
            <>
              <span className={styles.controlIcon} aria-hidden="true">
                <Keyboard size={22} />
              </span>
              <h2>Le premier saut</h2>
              <p>
                Tape le signe de la pierre dorée pour faire sauter Tapotam. Une erreur le fait vaciller.
                Réessaie depuis la même pierre.
              </p>
              <button
                ref={firstStart}
                type="button"
                className={styles.start}
                disabled={!ready}
                onClick={start}
              >
                Commencer la traversée <ArrowRight size={17} />
              </button>
              <small>
                {knownKeys === "fj"
                  ? "Tu commences avec F et J."
                  : knownKeys.length + " touches de ton parcours disponibles."}
              </small>
            </>
          )}
          {playing && (
            <>
              <div className={styles.prompt}>
                <kbd data-crossing-target={next}>{keyLegend(next)}</kbd>
                <div>
                  <small>
                    Pierre {position + 1} sur {stoneCount}
                  </small>
                  <h2>À toi de sauter</h2>
                </div>
              </div>
              <label className={styles.entryLabel} htmlFor="river-entry">
                Au clavier ou sur les touches ci-dessous
              </label>
              <input
                id="river-entry"
                ref={field}
                className={styles.entry}
                aria-label="Frappe de la traversée"
                aria-describedby="river-feedback"
                placeholder="Tape ici"
                inputMode="none"
                autoCapitalize="none"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                onKeyDown={(e) => {
                  if (e.repeat) e.preventDefault();
                }}
                onCompositionStart={() => {
                  composing.current = true;
                }}
                onCompositionEnd={(e) => {
                  composing.current = false;
                  enter(e.currentTarget.value);
                  e.currentTarget.value = "";
                }}
                onChange={(e) => {
                  if (composing.current || (e.nativeEvent as InputEvent).isComposing) return;
                  enter(e.currentTarget.value);
                  e.currentTarget.value = "";
                }}
                onPaste={(e) => {
                  e.preventDefault();
                  setPasteNote(true);
                }}
                onDrop={(e) => e.preventDefault()}
              />
              <div className={styles.pad} aria-label="Touches de la traversée">
                {choices.map((char) => (
                  <button
                    key={char}
                    type="button"
                    aria-label={"Touche " + keyLegend(char)}
                    onClick={() => {
                      enter(char);
                      field.current?.focus({ preventScroll: true });
                    }}
                  >
                    {keyLegend(char)}
                  </button>
                ))}
              </div>
              <p className={styles.feedback} id="river-feedback" role="status" data-wrong={!!game.wrong}>
                {pasteNote
                  ? "Tape ou touche un signe à la fois."
                  : game.wrong
                    ? `Tu as tapé ${game.wrong === " " ? "Espace" : keyLegend(game.wrong)}. Essaie ${keyLegend(next)} pour cette pierre.`
                    : position
                      ? `Pierre atteinte ! Tape ${keyLegend(next)} pour continuer.`
                      : `Tape ${keyLegend(next)} pour le premier saut.`}
              </p>
              <button type="button" className={styles.reset} onClick={returnToBank}>
                <RotateCcw size={12} /> Revenir au départ
              </button>
            </>
          )}
          {won && (
            <>
              <span className={styles.prize} aria-hidden="true">
                <svg viewBox="-23 -20 48 34">
                  <WaterLily variant={route} />
                </svg>
              </span>
              <div role="status">
                <small className={styles.wonKicker}>Traversée réussie</small>
                <h2>{riverRoutes[route].flower}</h2>
                <p>
                  {reward} {stoneCount - game.missed.length} sauts sur {stoneCount} du premier coup.
                </p>
              </div>
              <button ref={replay} type="button" className={styles.start} onClick={start}>
                <RotateCcw size={16} /> Rejouer la traversée
              </button>
            </>
          )}
        </div>
      </section>
      <section className={styles.herbarium} aria-labelledby="titre-herbier">
        <div className={styles.albumTitle}>
          <Flower2 size={22} aria-hidden="true" />
          <div>
            <h2 id="titre-herbier">Mon herbier</h2>
            <p>{count} / 3 fleurs sur cet appareil</p>
          </div>
        </div>
        <ul className={styles.specimens}>
          {riverRoutes.map((item, index) => {
            const found = Boolean(collection & (1 << index));
            return (
              <li key={item.flower} data-collected={found}>
                <svg viewBox="-24 -20 49 34" aria-hidden="true">
                  <WaterLily variant={index} />
                </svg>
                <span>
                  {item.flower}{" "}
                  <small>
                    {found ? (
                      <>
                        <Check size={12} aria-hidden="true" /> Cueilli
                      </>
                    ) : (
                      "À cueillir"
                    )}
                  </small>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
