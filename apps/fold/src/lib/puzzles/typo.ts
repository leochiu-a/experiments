import { type Random, seededRandom, shuffle } from "./day";
import { TYPO_BANK } from "./typo-bank";

export type TypoWord = {
  /** The word as set, perhaps with a slip in it. */
  shown: string;
  /** The word as it should be. */
  right: string;
};

/** Puts one slip into a word: two letters swapped, one dropped, one doubled, or a vowel changed. */
function slip(word: string, random: Random): string {
  const inner = () => 1 + Math.floor(random() * (word.length - 2));
  for (const kind of shuffle([0, 1, 2, 3], random)) {
    for (let tries = 0; tries < 6; tries += 1) {
      const at = inner();
      if (kind === 0 && at < word.length - 2 && word[at] !== word[at + 1])
        return word.slice(0, at) + word[at + 1] + word[at] + word.slice(at + 2);
      if (kind === 1 && word[at] !== word[at - 1] && word[at] !== word[at + 1])
        return word.slice(0, at) + word.slice(at + 1);
      if (kind === 2 && word[at] !== word[at + 1] && word[at] !== word[at - 1])
        return word.slice(0, at) + word[at] + word.slice(at);
      if (kind === 3 && "aeiou".includes(word[at])) {
        const vowel = shuffle(
          [..."aeiou"].filter((v) => v !== word[at]),
          random,
        )[0];
        return word.slice(0, at) + vowel + word.slice(at + 1);
      }
    }
  }
  return word.slice(0, 1) + word.slice(2);
}

/** Sets `count` slips into a paragraph: lower-case words of five letters or more, not the first word, none within two words of another. */
export function setTypos(paragraph: string, dayNumber: number, count = 5): TypoWord[] {
  const random = seededRandom(dayNumber * 40503 + 911);
  const words = paragraph.split(/\s+/).filter(Boolean);
  const parts = words.map((word) => /^([^A-Za-z]*)([a-z]{5,})([^A-Za-z]*)$/.exec(word));
  const candidates = parts.map((part, i) => (part && i > 0 ? i : -1)).filter((i) => i >= 0);
  const chosen: number[] = [];
  for (const i of shuffle(candidates, random)) {
    if (chosen.some((c) => Math.abs(c - i) < 3)) continue;
    chosen.push(i);
    if (chosen.length === count) break;
  }
  return words.map((word, i) => {
    const part = parts[i];
    if (!part || !chosen.includes(i)) return { shown: word, right: word };
    return { shown: part[1] + slip(part[2], random) + part[3], right: word };
  });
}

/** The day's paragraph, with its slips set. */
export function makeTypo(dayNumber: number): TypoWord[] {
  return setTypos(TYPO_BANK[dayNumber % TYPO_BANK.length], dayNumber);
}

/** A word with its punctuation taken off, as the blue pencil writes it. */
export function bareWord(word: string): string {
  return word.replace(/[^A-Za-z’'-]/g, "");
}
