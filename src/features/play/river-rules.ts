export const stoneCount = 7;

export const riverRoutes = [
  { place: "Le gué des roseaux", flower: "Nénuphar d’ivoire", petals: "#fff2ce", shade: "#dbc58c" },
  { place: "La baie des saules", flower: "Nénuphar rose", petals: "#ffc4bc", shade: "#dd8f91" },
  { place: "Le coude du soleil", flower: "Nénuphar doré", petals: "#f8d264", shade: "#e5aa49" },
] as const;

export function riverKeys(practised: string[]) {
  const keys = new Set("fj");
  for (const text of practised) {
    for (const char of text.normalize("NFC").toLocaleLowerCase("fr")) {
      if (/^[\p{L}\p{N}\p{P}€]$/u.test(char) || char === "+") keys.add(char);
    }
  }
  return [...keys].join("");
}

function shuffle<T>(values: T[], random: () => number) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

export function nextRiverPath(known: string, previous: string, random = Math.random) {
  const choices = shuffle([...riverKeys([known])], random).slice(0, 4);
  const stones: string[] = [];
  while (stones.length < stoneCount) stones.push(...shuffle([...choices], random));
  const path = stones.slice(0, stoneCount).join("");
  if (path !== previous) return path;
  return [...path].map((letter) => choices[(choices.indexOf(letter) + 1) % choices.length]).join("");
}

export type Crossing = { path: string; position: number; missed: number[]; wrong: string };

export function crossStone(state: Crossing, input: string): Crossing {
  let { position, missed, wrong } = state;
  for (const char of input.normalize("NFC").toLocaleLowerCase("fr")) {
    if (position === state.path.length) break;
    if (char === state.path[position]) {
      position++;
      wrong = "";
    } else {
      if (!missed.includes(position)) missed = [...missed, position];
      wrong = char;
    }
  }
  return { path: state.path, position, missed, wrong };
}

export function keyLegend(char: string) {
  return /^[a-z]$/.test(char) ? char.toUpperCase() : char;
}
