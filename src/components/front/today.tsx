"use client";

import { useSyncExternalStore } from "react";

// The date set in type when the page was printed. The reader's own day replaces it on arrival.
const PRINTED = "Monday 23 November 2026";

const DATE_LINE = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** "Thursday 10 December 2026", as the paper prints a date (bundle `Xe`). */
export function formatDateLine(date: Date): string {
  return DATE_LINE.format(date).replace(",", "");
}

const subscribe = () => () => {};
const readToday = () => formatDateLine(new Date());
const readPrinted = () => PRINTED;

/** Today's date on the edition line. The server prints the press date; the client sets the reader's. */
export function Today() {
  const date = useSyncExternalStore(subscribe, readToday, readPrinted);
  return <span data-today="">{date}</span>;
}
