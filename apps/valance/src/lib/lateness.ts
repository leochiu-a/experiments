// How late a train under a bed is. The rules are invented and always give the same answer.

export type Evening = {
  engines: number;
  wagons: number;
  books: number;
  marbles: number;
  cats: number;
  supper: number;
  dust: number;
};

export const TYPICAL: Evening = { engines: 2, wagons: 5, books: 3, marbles: 4, cats: 1, supper: 45, dust: 5 };

export function lateness({ engines, wagons, books, marbles, cats, supper, dust }: Evening) {
  const causes: [string, string, number][] = [
    ["Winding", "eleven turns an engine", engines * 2],
    ["Pulling", "sugar is heavy", Math.round(wagons * (0.6 + dust * 0.08))],
    ["Feeling about", "in tunnels and for marbles", books + Math.round(marbles * 1.5)],
    ["Waiting", "until the cat has finished", cats * 9],
  ];
  const late = causes.reduce((sum, [, , minutes]) => sum + minutes, 0);
  return { late, causes, spare: supper - late };
}

const two = (n: number) => String(n).padStart(2, "0");
/** The 18:42, with some minutes added. */
export const clock = (minutes: number) => {
  const m = 18 * 60 + 42 + minutes;
  return `${two(Math.floor(m / 60) % 24)}:${two(m % 60)}`;
};
