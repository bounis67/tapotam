const rows = [
  [..."&é\"'(-è_çà)="],
  [..."azertyuiop^$"],
  [..."qsdfghjklmù"],
  ["Maj G", ..."wxcvbn,;:!", "Maj D"],
  ["Espace", "Alt Gr"],
];
const fingers = [
  ["Petit doigt gauche", "&aqw"],
  ["Annulaire gauche", "észx"],
  ["Majeur gauche", '"edc'],
  ["Index gauche", "'(rtfgvb"],
  ["Index droit", "-èyuhjn,"],
  ["Majeur droit", "_ik;"],
  ["Annulaire droit", "çol:"],
  ["Petit doigt droit", "à)=p^$mù!"],
] as const;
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
const altGr: Record<string, string> = { "@": "à", "€": "e" };
const dead: Record<string, string> = { â: "a", ê: "e", î: "i", ô: "o", û: "u", ë: "e", ï: "i", ü: "u" };
export function KeyboardGuide({ expected, placement = false }: { expected: string; placement?: boolean }) {
  const lower = expected.toLocaleLowerCase("fr");
  const key = expected === " " ? "Espace" : (dead[lower] ?? altGr[expected] ?? shifted[expected] ?? lower);
  const finger = key === "Espace" ? "Pouce" : key && fingers.find(([, keys]) => keys.includes(key))?.[0];
  const shift = finger?.includes("gauche") ? "Maj D" : "Maj G";
  const directAccentCapital = expected !== lower && /^[éèçàù]$/u.test(lower);
  const needsShift =
    !directAccentCapital && (!!shifted[expected] || expected !== lower || ("ëïü".includes(lower) && !!lower));
  let hint = (expected === " " ? "Espace" : expected) + " · " + (finger || "Repère la touche");
  if (directAccentCapital)
    hint = expected + " · Utilise la composition des majuscules accentuées de ton système";
  else if (dead[lower])
    hint =
      ("ëïü".includes(lower) ? "Maj + ^" : "^") +
      " puis " +
      (expected !== lower ? "Maj + " : "") +
      key.toUpperCase();
  else if (altGr[expected]) hint = "Alt Gr + " + key.toUpperCase() + " pour " + expected;
  else if (needsShift) hint += " + Maj";
  return (
    <figure className="learn-keyboard">
      <figcaption>
        <span>AZERTY français</span>
        <strong>{placement ? "Position de repos" : !expected ? "Série complète" : hint}</strong>
      </figcaption>
      <div className="key-map" aria-hidden="true">
        {rows.map((row) => (
          <div className="key-map-row" key={row[0]}>
            {row.map((symbol) => {
              const lit = placement
                ? symbol === "f" || symbol === "j"
                : symbol === key ||
                  (needsShift && symbol === shift) ||
                  (!!altGr[expected] && symbol === "Alt Gr") ||
                  (!!dead[lower] && symbol === "^");
              return (
                <kbd
                  key={symbol}
                  data-home={symbol === "f" || symbol === "j" || undefined}
                  data-rest={(placement && symbol.length === 1 && "qsdfjklm".includes(symbol)) || undefined}
                  className={(lit ? "lit " : "") + (symbol === "Espace" ? "is-space" : "")}
                >
                  {symbol.startsWith("Maj") ? "⇧" : symbol === "Espace" ? "espace" : symbol}
                </kbd>
              );
            })}
          </div>
        ))}
      </div>
      {placement && (
        <div className="rest-legend">
          <span>Main gauche · Q S D F</span>
          <span>Main droite · J K L M</span>
        </div>
      )}
    </figure>
  );
}
