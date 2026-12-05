import book from "./data/tour-du-monde.json";
import { typingCopy, type Episode, type Length } from "./text";

let offset = 0;
const chapters = book.chapters.map(({ title, paragraphs }, index) => {
  const start = offset;
  const text = typingCopy(paragraphs.join(" ")).replace(/ +/gu, " ").trim();
  offset += text.length;
  return { number: index + 1, title, start, end: offset, text };
});
export const bookSize = offset;
export const bookInfo = {
  title: book.title,
  author: book.author,
  sourceTitle: book.sourceTitle,
  sourceUrl: book.sourceUrl,
  rights: book.rights,
};
export const contents = chapters.map(({ number, title, start }) => ({ number, title, start }));

export function episodeAt(raw: number, length: Length): Episode {
  const start = Math.max(0, Math.min(Number.isSafeInteger(raw) ? raw : 0, bookSize));
  const chapter = chapters.find((c) => c.end > start) ?? chapters[chapters.length - 1];
  const remaining = chapter.text.slice(start - chapter.start);
  let text = remaining;
  if (length !== "chapitre") {
    const max = length === "cinq-minutes" ? 150 : 50;
    const words: RegExpExecArray[] = [];
    for (const word of remaining.matchAll(/\S+\s*/gu)) {
      words.push(word);
      if (words.length >= Math.ceil(max * 1.4)) break;
    }
    if (words.length > max) {
      // Allow a sentence to finish just beyond the requested length.
      const before = words.slice(Math.floor(max * 0.66), max).reverse();
      const after = words.slice(max);
      const endsSentence = (word: RegExpExecArray) =>
        /[.!?]["']?\s*$/u.test(word[0]) && !/^(?:M|MM|Mme|Dr)\.\s*$/u.test(word[0]);
      const last =
        before.find(endsSentence) ??
        after.find(endsSentence) ??
        before.find((word) => /[,;:]\s*$/u.test(word[0])) ??
        words[max - 1];
      text = remaining.slice(0, last.index + last[0].length).trimEnd();
    }
  }
  // An inter-episode space is consumed as a page turn, never as an invisible target.
  const end = start + text.length;
  const next = end < chapter.end && chapter.text[end - chapter.start] === " " ? end + 1 : end;
  return { start, end: next, chapter: chapter.number, title: chapter.title, text, total: bookSize };
}
