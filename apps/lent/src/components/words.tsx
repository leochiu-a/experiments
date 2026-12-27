import { Fragment } from "react";

/** A line of copy; *stars* set a title in italics. */
export const Words = ({ text }: { text: string }) =>
  text
    .split("*")
    .map((part, i) => (i % 2 ? <em key={part}>{part}</em> : <Fragment key={part}>{part}</Fragment>));

/** A text that is there from the first to the second number, in windows scrolled within its scene (engine/cues.ts). */
export const Cue = ({
  from,
  to,
  className = "",
  children,
}: {
  from: number;
  to: number;
  className?: string;
  children: React.ReactNode;
}) => (
  <p className={`cue ${className}`} data-cue={`${from} ${to}`} data-clear="">
    {children}
  </p>
);
