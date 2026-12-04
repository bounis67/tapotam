export type Side = "left" | "right";
export type Digit = "pinky" | "ring" | "middle" | "index" | "thumb";
export type Finger = { side: Side; digit: Digit; key: string };
export type Point = { x: number; y: number };
export type Key = Point & {
  id: string;
  legend: string;
  alternate?: string;
  width: number;
  height: number;
  row: number;
};

const unit = 46,
  gap = 4;
type Cap = string | [id: string, units: number, label: string];
const rows: Cap[][] = [
  ["²", ..."&é\"'(-è_çà)=", ["back", 2, "⌫"]],
  [["tab", 1.5, "Tab"], ..."azertyuiop^$", ["enter", 1.5, "↵"]],
  [["caps", 1.75, "Verr. maj"], ..."qsdfghjklmù*", ["enter-tail", 1.25, ""]],
  [["shift-l", 1.25, "⇧"], "<", ..."wxcvbn,;:!", ["shift-r", 2.75, "⇧ Maj"]],
  [
    ["ctrl-l", 1.25, "Ctrl"],
    ["super-l", 1.25, "◇"],
    ["alt", 1.25, "Alt"],
    [" ", 6.25, "Espace"],
    ["altgr", 1.25, "Alt Gr"],
    ["super-r", 1.25, "◇"],
    ["menu", 1.25, "≡"],
    ["ctrl-r", 1.25, "Ctrl"],
  ],
];
const topLabels = ["", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "°", "+"];
export const keycaps: Key[] = rows.flatMap((row, rowIndex) => {
  let x = 26;
  return row.map((spec, i) => {
    const [id, units, legend] =
      typeof spec === "string"
        ? ([spec, 1, /^[a-z]$/.test(spec) ? spec.toUpperCase() : spec] as const)
        : spec;
    const key = {
      id,
      legend,
      row: rowIndex,
      x,
      y: 17 + rowIndex * 38,
      width: units * unit - gap,
      height: 33,
      alternate:
        rowIndex === 0
          ? topLabels[i]
          : ({ ";": ".", ",": "?", ":": "/", ù: "%", "^": "¨" } as Record<string, string>)[id],
    };
    x += units * unit;
    return key;
  });
});
const byId = new Map(keycaps.map((k) => [k.id, k]));
export function keyCenter(id: string): Point {
  const cap = byId.get(id)!;
  return { x: cap.x + cap.width / 2, y: cap.y + cap.height / 2 };
}
export const homes: Record<Side, Record<Digit, string>> = {
  left: { pinky: "q", ring: "s", middle: "d", index: "f", thumb: " " },
  right: { pinky: "m", ring: "l", middle: "k", index: "j", thumb: " " },
};
const names: Record<Digit, string> = {
  pinky: "Petit doigt",
  ring: "Annulaire",
  middle: "Majeur",
  index: "Index",
  thumb: "Pouce",
};
export const fingerName = (finger: Finger) =>
  names[finger.digit] + " " + (finger.side === "left" ? "gauche" : "droit");
const zones: [Side, Digit, string][] = [
  ["left", "pinky", "²&aqw<"],
  ["left", "ring", "észx"],
  ["left", "middle", '\"edc'],
  ["left", "index", "'(rtfgvb"],
  ["right", "index", "-èyuhjn,"],
  ["right", "middle", "_ik;"],
  ["right", "ring", "çol:"],
  ["right", "pinky", "à)=p^$mù!*"],
  ["right", "thumb", " "],
];
const shifted: Record<string, string> = {
  "1": "&",
  "2": "é",
  "3": '"',
  "4": "'",
  "5": "(",
  "6": "-",
  "7": "è",
  "8": "_",
  "9": "ç",
  "0": "à",
  ".": ";",
  "?": ",",
  "/": ":",
  "%": "ù",
  "+": "=",
};
const alt: Record<string, string> = { "@": "à", "€": "e" };
const dead: Record<string, string> = { â: "a", ê: "e", î: "i", ô: "o", û: "u", ë: "e", ï: "i", ü: "u" };
export function isDeadLetter(letter: string) {
  return !!dead[letter.toLowerCase()];
}
export type Guidance = { presses: Finger[]; label: string; hint: string };
export function guidance(char: string, accentReady = false): Guidance {
  const lower = char.toLocaleLowerCase("fr");
  if (!char) return { presses: [], label: "Terminé", hint: "Passage terminé" };
  if (char !== lower && /^[éèçàù]$/u.test(lower))
    return { presses: [], label: char, hint: "Utilise la saisie des majuscules accentuées de ton système." };
  const compound = dead[lower];
  const mark = compound && !accentReady;
  const key = compound ? (mark ? "^" : compound) : (alt[char] ?? shifted[char] ?? lower);
  const zone = zones.find(([, , keys]) => keys.includes(key));
  const label = char === " " ? "Espace" : char;
  if (!zone) return { presses: [], label, hint: "Repère la touche sur ton clavier." };
  const [side, digit] = zone;
  const primary: Finger = { side, digit, key };
  const presses = [primary];
  const shift = mark ? "ëïü".includes(lower) : !!shifted[char] || char !== lower;
  if (alt[char]) presses.push({ side: "right", digit: "thumb", key: "altgr" });
  else if (shift)
    presses.push(
      side === "left"
        ? { side: "right", digit: "pinky", key: "shift-r" }
        : { side: "left", digit: "pinky", key: "shift-l" },
    );
  let hint = fingerName(primary);
  if (compound)
    hint += mark
      ? " · " + ("ëïü".includes(lower) ? "Maj + ^" : "^") + " puis " + compound.toUpperCase()
      : " · termine avec " + compound.toUpperCase();
  else if (alt[char]) hint += " + pouce droit sur Alt Gr";
  else if (shift) hint += " + Maj " + (side === "left" ? "droite" : "gauche");
  return { presses, label, hint };
}
