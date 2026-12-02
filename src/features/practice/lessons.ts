export const modes = ["echauffement", "bases", "entrainement"] as const;
export type Mode = (typeof modes)[number];
export type SessionRoute = Mode | "revision";

export type Exercise = {
  mode: Mode;
  route: SessionRoute;
  label: string;
  title: string;
  instruction: string;
  text: string;
  keys: { symbol: string; caption: string }[];
};

export type Result = {
  mode: Mode;
  accuracy: number;
  mistakes: number;
  reviewKeys: string[];
};

export const lessons: Record<Mode, Exercise> = {
  echauffement: {
    mode: "echauffement",
    route: "echauffement",
    label: "Échauffement",
    title: "Trouve tes repères.",
    instruction: "Pose tes index sur F et J. Le petit relief de ces deux touches te guide, même les yeux sur le texte.",
    text: "fj jf ff jj fj jf",
    keys: [{ symbol: "F", caption: "Index gauche" }, { symbol: "J", caption: "Index droit" }],
  },
  bases: {
    mode: "bases",
    route: "bases",
    label: "Les bases",
    title: "Deux doigts de plus.",
    instruction: "Garde tes index sur F et J. Tes majeurs se posent à côté, sur D et K.",
    text: "df jk fd kj dj fk dfjk",
    keys: [{ symbol: "D", caption: "Majeur gauche" }, { symbol: "K", caption: "Majeur droit" }],
  },
  entrainement: {
    mode: "entrainement",
    route: "entrainement",
    label: "Entraînement",
    title: "Passe aux phrases.",
    instruction: "Recopie la phrase à ton rythme, en gardant la majuscule, les accents et le point.",
    text: "La mélodie résonne sur le clavier.",
    keys: [{ symbol: "é", caption: "Accent aigu" }, { symbol: ".", caption: "Ponctuation" }],
  },
};

export function isMode(value: unknown): value is Mode {
  return modes.some((mode) => mode === value);
}

export function recommend(last: Result | null): Exercise {
  if (!last) return lessons.echauffement;
  const [first, second] = last.reviewKeys;
  if (first) {
    const keys = second ? [first, second] : [first];
    const pair = second ?? [...lessons[last.mode].text.toLowerCase()].find((key) => key !== first && /^\p{L}$/u.test(key)) ?? first;
    return {
      mode: last.mode,
      route: "revision",
      label: "Révision ciblée",
      title: "Reprends " + keys.map((key) => key.toLocaleUpperCase("fr")).join(" et ") + ".",
      instruction: "Cette courte série reprend les lettres qui t’ont posé problème lors de ta dernière séance.",
      text: [first + first, pair + first, first + pair, pair + pair, first + pair].join(" "),
      keys: [...new Set([first, pair])].map((symbol) => ({
        symbol: symbol.toLocaleUpperCase("fr"), caption: keys.includes(symbol) ? "À revoir" : "Point d’appui",
      })),
    };
  }
  if (last.mistakes > 0) return lessons[last.mode];
  return last.mode === "echauffement" ? lessons.bases : lessons.entrainement;
}
