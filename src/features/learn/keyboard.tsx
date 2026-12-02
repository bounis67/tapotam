const rows = [
  [..."&é\"'(-è_çà)="], [..."azertyuiop^$"], [..."qsdfghjklmù"],
  ["Maj G", ..."wxcvbn,;:!", "Maj D"], ["Espace"],
];
const fingers = [
  ["Petit doigt gauche", "&aqw"], ["Annulaire gauche", "észx"], ["Majeur gauche", "\"edc"],
  ["Index gauche", "'(rtfgvb"], ["Index droit", "-èyuhjn,"],
  ["Majeur droit", "_ik;"], ["Annulaire droit", "çol:"], ["Petit doigt droit", "à)=p^$mù!"],
] as const;
const shifted: Record<string, string> = { "1": "&", "2": "é", "3": '"', "4": "'", "5": "(", "6": "-", "7": "è", "8": "_", "9": "ç", "0": "à", ".": ";", "?": "," };

export function KeyboardGuide({ expected, placement = false }: { expected: string; placement?: boolean }) {
  const key = expected === " " ? "Espace" : shifted[expected] ?? expected.toLocaleLowerCase("fr");
  const finger = key === "Espace" ? "Pouce" : key && fingers.find(([, keys]) => keys.includes(key))?.[0];
  const needsShift = !!shifted[expected] || expected !== expected.toLocaleLowerCase("fr");
  const shift = finger?.includes("gauche") ? "Maj D" : "Maj G";
  return (
    <figure className="learn-keyboard">
      <figcaption><span>AZERTY français</span><strong>{placement ? "Position de repos" : !expected ? "Série complète" :
        (expected === " " ? "Espace" : expected.toLocaleUpperCase("fr")) + " · " + (finger ?? "Repère la touche") + (needsShift ? " + Maj" : "")}</strong></figcaption>
      <div className="key-map" aria-hidden="true">
        {rows.map((row) => <div className="key-map-row" key={row[0]}>
          {row.map((symbol) => <kbd key={symbol} data-home={symbol === "f" || symbol === "j" || undefined}
            data-rest={placement && symbol.length === 1 && "qsdfjklm".includes(symbol) || undefined}
            className={((placement ? symbol === "f" || symbol === "j" : symbol === key || (needsShift && symbol === shift)) ? "lit " : "") + (symbol === "Espace" ? "is-space" : "")}>
            {symbol.length === 1 ? symbol : symbol === "Espace" ? "espace" : "⇧"}
          </kbd>)}
        </div>)}
      </div>
      {placement && <div className="rest-legend"><span>Main gauche · Q S D F</span><span>Main droite · J K L M</span></div>}
    </figure>
  );
}
