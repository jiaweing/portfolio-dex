/* The year in lights over the room at New Year: its numbers as dots, the
   way a scoreboard has them. */

/** The numbers, as dots: five across and seven down */
const FONT: Record<string, string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
};
/** A number is five dots wide, with a dot and a half between two */
const PITCH = 6.5;

/** Where the dots of a year are, in dots from its middle: x across, y up */
export function dotsOf(year: number) {
  const text = String(year);
  const wide = text.length * PITCH - 1.5;
  const dots: { x: number; y: number }[] = [];
  [...text].forEach((digit, at) => {
    (FONT[digit] ?? []).forEach((row, down) => {
      [...row].forEach((on, across) => {
        if (on === "1") {
          dots.push({ x: at * PITCH + across - (wide - 1) / 2, y: 3 - down });
        }
      });
    });
  });
  return { dots, wide };
}
