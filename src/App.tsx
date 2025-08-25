import { useState } from "react";

const colourNames = ["red", "green", "blue", "yellow", "cyan", "magenta"];

const singleLetterMap: Record<string, string> = {
  r: "red",
  g: "green",
  b: "blue",
  y: "yellow",
  c: "cyan",
  m: "magenta",
};

type ColourName = (typeof colourNames)[number];
type BallColour = ColourName | null;

interface Ratio {
  r: number;
  g: number;
  b: number;
  y: number;
  c: number;
  m: number;
}

function blankRatios(count: number): Ratio[] {
  return Array.from({ length: count }, () => ({
    r: 0,
    g: 0,
    b: 0,
    y: 0,
    c: 0,
    m: 0,
  }));
}

const colourMap: Record<ColourName, string> = {
  red: "#d67375",
  green: "#8eb485",
  blue: "#355eae",
  yellow: "#f2c28b",
  cyan: "#83a7e7",
  magenta: "#9483d9",
};

function ratioToGradient(ratio: Ratio) {
  const total = Object.values(ratio).reduce((a, b) => a + b, 0);
  if (total === 0) {
    return "gray";
  }
  const percentages = {
    red: (ratio.r / total) * 100,
    green: (ratio.g / total) * 100,
    blue: (ratio.b / total) * 100,
    yellow: (ratio.y / total) * 100,
    cyan: (ratio.c / total) * 100,
    magenta: (ratio.m / total) * 100,
  };
  const gradientParts = [];
  let currentStart = 0;
  for (const [colour, percent] of Object.entries(percentages)) {
    if (percent > 0) {
      gradientParts.push(
        `${colourMap[colour]} ${currentStart}% ${currentStart + percent}%`,
      );
      currentStart += percent;
    }
  }
  return `conic-gradient(${gradientParts.join(", ")})`;
}

function pickRandomColour(): ColourName {
  const randomIndex = Math.floor(Math.random() * colourNames.length);
  return colourNames[randomIndex];
}

interface Guess {
  guessName: string;
  guess: BallColour[];
  filled: number;
  empty: number;
}

function App() {
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [answer] = useState<BallColour[]>(() => [
    pickRandomColour(),
    pickRandomColour(),
    pickRandomColour(),
    pickRandomColour(),
  ]);
  // const [answer] = useState<BallColour[]>(() => ["red", "blue", "red", "red"]);

  const [possible, setPossible] = useState<string[]>(() => buildAll());
  const [rankedGuesses, setRankedGuesses] = useState(
    [] as { guess: string; setsLeft: number }[],
    // () => rankGuesses(buildAll()),
  );

  const [currentGuess, setCurrentGuess] = useState<BallColour[]>(
    Array(4).fill(null),
  );

  function guess() {
    let filled = 0;
    let empty = 0;
    const unusedAnswer: BallColour[] = [...answer];
    const unusedGuess = [...currentGuess];

    for (let i = 0; i < 4; i++) {
      if (currentGuess[i] === unusedAnswer[i]) {
        filled++;
        unusedAnswer[i] = null; // Mark as used
        unusedGuess[i] = null; // Mark as used
      }
    }

    for (let i = 0; i < 4; i++) {
      if (unusedGuess[i] === null) continue;
      const isIn = unusedAnswer.indexOf(unusedGuess[i]);
      if (isIn >= 0) {
        empty++;
        unusedAnswer[isIn] = null; // Mark as used
      }
    }

    const newPossible = stillPossible(
      possible,
      currentGuess.map((c) => (c ? c[0].toUpperCase() : "")).join(""),
      filled,
      empty,
    );

    setPossible(newPossible);

    // setRankedGuesses(rankGuesses(newPossible));

    setGuesses((prevGuesses) => {
      const newGuess: Guess = {
        guessName: `Guess ${prevGuesses.length + 1}`,
        guess: currentGuess,
        filled,
        empty,
      };
      return [newGuess, ...prevGuesses];
    });
    setCurrentGuess(Array(4).fill(null));
  }

  const blankCount = 10 - guesses.length;
  const blanks = Array.from({ length: blankCount }, (_, i) => ({
    guessName: `Blank ${i + 1}`,
    guess: [null, null, null, null] as (ColourName | null)[],
    filled: 0,
    empty: 0,
  }));

  const ratios = possible.reduce((acc, curr) => {
    curr.split("").forEach((c, i) => {
      acc[i][c.toLowerCase() as keyof Ratio]++;
    });
    return acc;
  }, blankRatios(4));

  const clear = (index: number) => {
    setCurrentGuess((prev) => {
      const newGuess = [...prev];
      newGuess[index] = null;
      return newGuess;
    });
  };

  return (
    <div className="text-center">
      {blanks.map((g) => (
        <BallSet
          key={`guess-${g.guessName}`}
          colourNames={g.guess}
          filled={g.filled}
          empty={g.empty}
        />
      ))}
      <BallSet
        clickBall={clear}
        isCurrent
        colourNames={currentGuess}
        filled={0}
        empty={0}
      />
      {guesses.map((g) => (
        <BallSet
          key={`guess-${g.guessName}`}
          colourNames={g.guess}
          filled={g.filled}
          empty={g.empty}
        />
      ))}

      <div>
        <button type="button" onClick={guess}>
          Guess
        </button>
        <button
          type="button"
          onClick={() => setCurrentGuess(Array(4).fill(null))}
        >
          Clear
        </button>
      </div>

      <div className="flex justify-center mt-4">
        {colourNames.map((colour) => (
          <button
            key={colour}
            type="button"
            className="m-2 p-2 rounded-full w-8 h-8"
            style={{ backgroundColor: colourMap[colour] }}
            onClick={() => {
              setCurrentGuess((prev) => {
                const newGuess = [...prev];
                const firstNullIndex = newGuess.indexOf(null);
                if (firstNullIndex !== -1) {
                  newGuess[firstNullIndex] = colour;
                }
                return newGuess;
              });
            }}
          />
        ))}
      </div>

      <div className="flex ml-auto mr-auto w-fit">
        {ratios.map((r, i) => (
          <div
            key={`ratio-${i}-${JSON.stringify(r)}`}
            className="w-8 h-8 rounded-full m-4"
            style={{
              backgroundImage: ratioToGradient(r),
            }}
          />
        ))}
      </div>

      <div className="text-white bg-white p-4 rounded mt-4">
        <p>
          <span className="text-black">Answer:</span> {answer.join(", ")}
        </p>
      </div>
      <div>
        <h2>Ratios</h2>
        <pre>{JSON.stringify(ratios, null, 2)}</pre>
      </div>
      <h2>Possible Answers ({possible.length})</h2>
      <pre>{JSON.stringify(possible, null, 2)}</pre>
      <pre>{JSON.stringify(rankedGuesses, null, 2)}</pre>
    </div>
  );
}

function Ball({ colour }: { colour: string }) {
  return (
    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: colour }} />
  );
}

function BallSet({
  colourNames,
  filled,
  empty,
  isCurrent,
  clickBall,
}: {
  colourNames: BallColour[];
  filled?: number;
  empty?: number;
  isCurrent?: boolean;
  clickBall?: (index: number) => void;
}) {
  const guesses = (colourNames ?? []).map(
    (c) => (c && colourMap[c]) ?? "#AAAAAA",
  );

  const borderStyle = isCurrent ? "border-2 " : "";

  return (
    <div
      className={`grid grid-cols-[1fr_auto_1fr] w-fit m-auto justify-center rounded ${borderStyle}`}
    >
      <div />
      <div className="flex">
        {guesses.map((guess, i) => (
          <button
            type="button"
            key={`k${i}-f${guess}`}
            className="m-2"
            onClick={() => clickBall?.(i)}
          >
            <Ball colour={guess} />
          </button>
        ))}
      </div>
      <AnswerPegSet filled={filled} empty={empty} />
    </div>
  );
}

function AnswerPeg({ fill }: { fill?: boolean }) {
  return (
    <div
      className="w-2 h-2 rounded-full border-2 border-brown-500"
      style={{
        backgroundColor: fill ? "#000" : "transparent",
        visibility: fill === undefined ? "hidden" : "visible",
      }}
    />
  );
}

function AnswerPegSet(
  { filled, empty }: { filled?: number; empty?: number } = {
    filled: 0,
    empty: 0,
  },
) {
  const pegs = [...Array(filled).fill(true), ...Array(empty).fill(false)];

  return (
    <div className="grid grid-cols-2 w-6 h-6 m-2">
      {pegs.map((fill, i) => (
        <div key={`k${i}-${fill ? "f" : "e"}`}>
          <AnswerPeg fill={fill} />
        </div>
      ))}
    </div>
  );
}

export default App;

const possibleResults = [
  "",
  "T",
  "TT",
  "TTT",
  "TTTT",
  "F",
  "FF",
  "FFF",
  "FFFF",
  "TF",
  "TFF",
  "TFFF",
  "TTF",
  "TTFF",
];

function rankGuesses(possible: string[]) {
  const guesses = possible.map((g) => {
    const res = [] as number[];
    for (const r of possibleResults) {
      const [filled, empty] = [
        r.split("").filter((c) => c === "T").length,
        r.split("").filter((c) => c === "F").length,
      ];
      const stillPossibleSet = stillPossible(possible, g, filled, empty);
      if (stillPossibleSet.length > 0) {
        res.push(stillPossibleSet.length);
      }
      // console.log({ g, r, filled, empty, len: stillPossibleSet.length });
    }

    return {
      guess: g,
      res,
      setsLeft: res.reduce((a, b) => a + b - 1, 0) / res.length,
    };
  });

  guesses.sort((a, b) => a.setsLeft - b.setsLeft);
  return guesses;
}

function stillPossible(
  inSet: string[],
  guess: string,
  filled: number,
  empty: number,
) {
  const outSet = [...inSet];
  const guessArr = guess.split("");
  for (let i = outSet.length - 1; i >= 0; i--) {
    const attempt = outSet[i];
    const attemptArr = attempt.split("");
    let f = 0;
    let e = 0;
    const unusedAttempt: string[] = [];
    const unusedGuess: string[] = [];
    for (let j = 0; j < 4; j++) {
      if (attemptArr[j] === guessArr[j]) {
        f++;
      } else {
        unusedAttempt.push(attemptArr[j]);
        unusedGuess.push(guessArr[j]);
      }
    }
    for (let j = 0; j < unusedGuess.length; j++) {
      const isIn = unusedAttempt.indexOf(unusedGuess[j]);
      if (isIn >= 0) {
        e++;
        unusedAttempt[isIn] = ""; // Mark as used
      }
    }
    if (f !== filled || e !== empty) {
      outSet.splice(i, 1);
    }
  }
  return outSet;
}

function buildAll() {
  const options = "RGBYCM".split("");
  const results: string[] = [];
  for (let i = 0; i < options.length; i++) {
    for (let j = 0; j < options.length; j++) {
      for (let k = 0; k < options.length; k++) {
        for (let l = 0; l < options.length; l++) {
          results.push(`${options[i]}${options[j]}${options[k]}${options[l]}`);
        }
      }
    }
  }
  return results;
}
