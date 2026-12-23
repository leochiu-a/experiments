// The five-by-five crossword: three words across (rows 1, 3, 5) and three down (columns 1, 3, 5),
// crossing at nine squares. One set a day, in turn.

export type Way = "across" | "down";

type WordSet = {
  across: [string, string, string];
  down: [string, string, string];
  clues: { across: [string, string, string]; down: [string, string, string] };
};

const WORD_SETS: WordSet[] = [
  {
    across: ["PAPER", "STAMP", "EVERY"],
    down: ["PASTE", "PLATE", "REPLY"],
    clues: {
      across: [
        "What a newspaper is printed on",
        "It pays for a letter’s journey",
        "Each one, with none left out",
      ],
      down: ["What follows cut", "A flat dish", "An answer"],
    },
  },
  {
    across: ["PRESS", "PLATE", "RULER"],
    down: ["PAPER", "EMAIL", "STEER"],
    clues: {
      across: ["To push down on", "Dinner is served on one", "It draws a straight line, or wears a crown"],
      down: ["Sheets of it make a book", "A letter with no stamp", "To guide a car or a ship"],
    },
  },
  {
    across: ["PROOF", "SHEET", "EMAIL"],
    down: ["PASTE", "OPERA", "FATAL"],
    clues: {
      across: ["A trial print, read for mistakes", "One piece of paper", "It arrives in an inbox"],
      down: ["Glue for paper", "A play that is sung", "Deadly"],
    },
  },
  {
    across: ["SERIF", "ALIGN", "PRESS"],
    down: ["STAMP", "RAISE", "FONTS"],
    clues: {
      across: [
        "The small foot at the end of a letter’s stroke",
        "To bring into line",
        "Newspapers, taken together",
      ],
      down: ["To bring a foot down hard", "To lift", "Typefaces, as a computer lists them"],
    },
  },
  {
    across: ["TITLE", "PLATE", "SHEET"],
    down: ["TYPOS", "TRADE", "EVENT"],
    clues: {
      across: ["The name of a book", "A car carries its number on one", "It goes on a bed"],
      down: ["Slips of the keyboard", "Buying and selling", "Something that happens"],
    },
  },
  {
    across: ["CARET", "SPACE", "STYLE"],
    down: ["CASES", "READY", "THEME"],
    clues: {
      across: [
        "The mark that shows where something is to go in",
        "The longest key on a keyboard",
        "A manner of writing",
      ],
      down: ["Upper and lower, for letters", "Prepared", "The subject that runs through a work"],
    },
  },
  {
    across: ["BLEED", "IMAGE", "FOLDS"],
    down: ["BRIEF", "EMAIL", "DRESS"],
    clues: {
      across: ["To lose blood", "A picture", "Creases made by doubling paper over"],
      down: ["Short", "It is sent to an address with an @ in it", "To put clothes on"],
    },
  },
];

export type Clue = {
  number: number;
  way: Way;
  text: string;
  /** The squares the answer fills, in reading order. */
  cells: number[];
};

export type Crossword = {
  size: 5;
  /** The answer, square by square; `#` for a black square. */
  letters: string[];
  /** The clue number printed in each square, 0 for none. */
  numbers: number[];
  /** Across first, then down, each by number. */
  clues: Clue[];
};

export function makeCrossword(dayNumber: number): Crossword {
  const set = WORD_SETS[((dayNumber % WORD_SETS.length) + WORD_SETS.length) % WORD_SETS.length];
  const letters: string[] = [];
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const across = row % 2 === 0 ? set.across[row / 2][col] : "";
      const down = col % 2 === 0 ? set.down[col / 2][row] : "";
      if (across && down && across !== down)
        throw new Error(`The crossword does not cross at row ${row + 1}, column ${col + 1}.`);
      letters.push(across || down || "#");
    }
  }
  const numbers: number[] = Array(25).fill(0);
  const clues: Clue[] = [];
  let number = 1;
  for (let cell = 0; cell < 25; cell += 1) {
    const row = Math.floor(cell / 5);
    const col = cell % 5;
    const startsAcross = row % 2 === 0 && col === 0;
    const startsDown = col % 2 === 0 && row === 0;
    if (!startsAcross && !startsDown) continue;
    numbers[cell] = number;
    if (startsAcross)
      clues.push({
        number,
        way: "across",
        text: set.clues.across[row / 2],
        cells: Array.from({ length: 5 }, (_, i) => row * 5 + i),
      });
    if (startsDown)
      clues.push({
        number,
        way: "down",
        text: set.clues.down[col / 2],
        cells: Array.from({ length: 5 }, (_, i) => i * 5 + col),
      });
    number += 1;
  }
  clues.sort((a, b) => (a.way === b.way ? a.number - b.number : a.way === "across" ? -1 : 1));
  return { size: 5, letters, numbers, clues };
}
