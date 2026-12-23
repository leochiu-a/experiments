import { useSyncExternalStore } from "react";
import type { PaintId } from "./pieces";

// What the visitor has put by. It stays in this browser and is sent nowhere.

export type Kept = { slug: string; paint: PaintId | string };
const KEY = "umbel-list";
const NONE: Kept[] = [];
let list: Kept[] | undefined;
const watchers = new Set<() => void>();

function read() {
  if (list) return list;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    list = Array.isArray(saved) ? saved.filter((k): k is Kept => typeof k?.slug === "string") : [];
  } catch {
    list = [];
  }
  return list;
}

function write(next: Kept[]) {
  list = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  for (const tell of watchers) tell();
}

export const keep = (piece: Kept) => write([...read().filter((k) => k.slug !== piece.slug), piece]);
export const drop = (slug: string) => write(read().filter((k) => k.slug !== slug));

export const useList = () =>
  useSyncExternalStore(
    (tell) => {
      watchers.add(tell);
      return () => watchers.delete(tell);
    },
    read,
    () => NONE,
  );
