// The round book: small feats, kept in this browser only.
import { useSyncExternalStore } from "react";
import { NOTES } from "./places";
import { set } from "./state";

type Feat = { id: string; title: string; text: string; of: number };
export const FEATS: Feat[] = [
  { id: "away", title: "Up before the hens", text: "Leave the gate.", of: 1 },
  { id: "places", title: "Knows the way", text: "Call at every place on the map.", of: 6 },
  {
    id: "notes",
    title: "Reads other people’s post",
    text: "Read every note on Notes Lane.",
    of: NOTES.length,
  },
  { id: "strike", title: "Empties", text: "Knock down all ten bottles with one cheese.", of: 1 },
  { id: "round", title: "Six pints", text: "Finish the round.", of: 1 },
  { id: "early", title: "Still warm", text: "Finish the round before the sun is up.", of: 1 },
  { id: "sea", title: "As the name says", text: "Stay at sea for ten seconds.", of: 1 },
  { id: "cream", title: "Whipped", text: "Set off five churns.", of: 5 },
];

const KEY = "float:book";
type Book = { feats: Record<string, string[]>; best: number | null };
const EMPTY: Book = { feats: {}, best: null };
let book = EMPTY;
let opened = false;
const readers = new Set<() => void>();

function open() {
  if (opened) return book;
  opened = true;
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? "null") as Book | null;
    if (kept?.feats) book = kept;
  } catch {}
  return book;
}
function write(next: Book) {
  book = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(book));
  } catch {}
  for (const read of readers) read();
}

export const best = () => open().best;
export const keepBest = (seconds: number) =>
  write({ ...open(), best: Math.min(seconds, open().best ?? Infinity) });

/** Notes one part of a feat. The same `part` counts once. */
export function mark(id: string, part = "1") {
  const had = open().feats[id] ?? [];
  const feat = FEATS.find((f) => f.id === id)!;
  if (had.includes(part) || had.length >= feat.of) return;
  const now = [...had, part];
  write({ ...book, feats: { ...book.feats, [id]: now } });
  if (now.length === feat.of) set({ toast: { title: feat.title, text: feat.text, key: Date.now() } });
}
export const clearBook = () => write(EMPTY);

const listen = (read: () => void) => {
  readers.add(read);
  return () => void readers.delete(read);
};
export const useBook = () => useSyncExternalStore(listen, open, () => EMPTY);
