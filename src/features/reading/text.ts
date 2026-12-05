export type Length = "court" | "cinq-minutes" | "chapitre";
export type Episode = {
  start: number;
  end: number;
  total: number;
  chapter: number;
  title: string;
  text: string;
};
export const bookId = "le-tour-du-monde";
export const lengths: { value: Length; label: string; description: string }[] = [
  { value: "court", label: "Passage court", description: "Environ 50 mots" },
  { value: "cinq-minutes", label: "Cinq minutes", description: "Environ 150 mots, à 30 mots/min" },
  { value: "chapitre", label: "Chapitre entier", description: "Jusqu’à la fin du chapitre" },
];

// Keep the edition intact in the catalogue. The typing copy uses characters
// available on a French keyboard, including equivalents produced by mobile IMEs.
export function typingCopy(original: string) {
  return original
    .normalize("NFC")
    .replace(/[’‘ʼ]/gu, "'")
    .replace(/[“”«»]/gu, '"')
    .replace(/[‐‑‒–—―]/gu, "-")
    .replace(/…/gu, "...")
    .replace(/œ/gu, "oe")
    .replace(/Œ/gu, "OE")
    .replace(/æ/gu, "ae")
    .replace(/Æ/gu, "AE")
    .replace(/\s/gu, " ");
}
