import type { Icon } from "@/lib/copy";

const PATHS: Record<Icon, string> = {
  flag: "M9 28V4M9 5c5-2 8 3 14 0v9c-6 3-9-2-14 0",
  rope: "M6 24c10 4 20 0 18-6S8 16 8 10s12-7 16-3M6 24l-2 4",
  tent: "M16 6L4 26h24zM16 6v8M12 26l4-12 4 12",
  pepper: "M16 6a10 10 0 100 20 10 10 0 000-20M10 12c4 1 5 4 4 8M20 9c-2 3-1 6 3 8M16 21l3 3",
  crumb: "M7 20l3-9 8-4 7 6-1 9-8 4zM13 14l.01 0M19 13l.01 0M16 19l.01 0M21 19l.01 0",
  cup: "M7 10h16l-2 15H9zM9 14h12M13 6c0-2 2-1 2-3M18 6c0-2 2-1 2-3",
  steam: "M10 27c-4-5 4-7 0-12s3-7 1-10M17 27c-4-5 4-7 0-12s3-7 1-10M24 27c-4-5 4-7 0-12s3-7 1-10",
  fork: "M11 4v8c0 6 10 6 10 0V4M16 4v24",
  clock: "M16 5a11 11 0 100 22 11 11 0 000-22M16 10v6l5 4",
};
export const Glyph = ({ name }: { name: Icon }) => (
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);
