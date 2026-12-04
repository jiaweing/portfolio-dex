/* The Christmas songbook: ten classic carols, each old enough to belong to
   everyone, written out by hand for the Christmas piece to play.

   A tune is written bar by bar in the letters of ABC notation, in C major
   or A minor. C to B run up from middle C, c to b are the octave above, a
   comma after a letter drops it an octave and ^ before it makes it sharp.
   The number after a note is its length in beats: 2, 3/ (one and a half),
   / (a half), 3/4 or /4. z is a rest, and a short first bar is an upbeat.

   Chords are written one bar at a time too. A bar with several chords
   shares its beats between them; two chords in a bar of three take two
   beats and one. */

import type { Carol } from "./carol-score";

const jingleBells: Carol = {
  name: "Jingle Bells",
  bpm: 112,
  beats: 4,
  shift: 2,
  bells: 2,
  tune: `
    G, E D C | G,3 G,/ G,/ | G, E D C | A,4 |
    A, F E D | B,4 | G G F D | E4 |
    G, E D C | G,4 | G, E D C | A,3 A, |
    A, F E D | G G G G | A G F D | C2 z G |
    E E E2 | E E E2 | E G C3/ D/ | E4 |
    F F F3/ F/ | F E E E/ E/ | E D D E | D2 G2 |
    E E E2 | E E E2 | E G C3/ D/ | E4 |
    F F F3/ F/ | F E E E/ E/ | G G F D | C4 |`,
  chords: `
    C | C | C | F | F | G | G7 | C |
    C | C | C | F | F | C | Dm G7 | C |
    C | C | C | C | F | F C C C | D7 | G7 |
    C | C | C | C | F | F C C C | G7 | C |`,
};

const deckTheHalls: Carol = {
  name: "Deck the Halls",
  bpm: 108,
  beats: 4,
  shift: 3,
  bells: 2,
  tune: `
    G3/ F/ E D | C D E C | D/ E/ F/ D/ E3/ D/ | C B, C2 |
    G3/ F/ E D | C D E C | D/ E/ F/ D/ E3/ D/ | C B, C2 |
    D3/ E/ F D | E3/ F/ G D | E/ ^F/ G A/ B/ c | B A G2 |
    G3/ F/ E D | C D E C | A/ A/ A/ A/ G3/ F/ | E D C2 |`,
  chords: `
    C C C G7 | C G7 C C | G7 C | C G7 C C |
    C C C G7 | C G7 C C | G7 C | C G7 C C |
    G7 | C C C G | Am G D7 Am | G D7 G G |
    C C C G7 | C G7 C C | F C | C G7 C C |`,
};

const weWishYou: Carol = {
  name: "We Wish You a Merry Christmas",
  bpm: 132,
  beats: 3,
  shift: 5,
  bells: 1,
  tune: `
    G, | C C/ D/ C/ B,/ | A, A, A, | D D/ E/ D/ C/ | B, G, G, |
    E E/ F/ E/ D/ | C A, G,/ G,/ | A, D B, | C2 G, |
    C C C | B,2 B, | C B, A, | G,2 D |
    E D C | G G, G,/ G,/ | A, D B, | C2 |`,
  chords: `
    C | F | D7 | G | E7 | Am | Dm G7 | C |
    C | G | Am Am D7 | G | C | C | Dm G7 | C |`,
};

const silentNight: Carol = {
  name: "Silent Night",
  bpm: 84,
  beats: 3,
  shift: -2,
  bells: 0,
  tune: `
    G3/ A/ G | E3 | G3/ A/ G | E3 | d2 d | B3 | c2 c | G3 |
    A2 A | c3/ B/ A | G3/ A/ G | E3 | A2 A | c3/ B/ A | G3/ A/ G | E3 |
    d2 d | f3/ d/ B | c3 | e3 | c3/ G/ E | G3/ F/ D | C3 | z3 |`,
  chords: `
    C | C | C | C | G | G7 | C | C |
    F | F | C | C | F | F | C | C |
    G7 | G7 | C | C | C | G7 | C | C |`,
};

const joyToTheWorld: Carol = {
  name: "Joy to the World",
  bpm: 96,
  beats: 4,
  shift: 2,
  bells: 1,
  tune: `
    c B3/4 A/4 G3/ F/ | E D C3/ G/ | A3/ A/ B3/ B/ | c7/ c/ |
    c/ B/ A/ G/ G3/4 F/4 E/ c/ | c/ B/ A/ G/ G3/4 F/4 E/ E/ |
    E/ E/ E/ E/4 F/4 G3/ F/4 E/4 | D/ D/ D/ D/4 E/4 F3/ E/4 D/4 |
    E/ c A/ G3/4 F/4 E/ F/ | E D C2 |`,
  chords: `
    C | C G7 C C | F G | C | C | C |
    C | G7 | C F C C | C G7 C C |`,
};

const oChristmasTree: Carol = {
  name: "O Christmas Tree",
  bpm: 96,
  beats: 3,
  shift: 5,
  bells: 1,
  tune: `
    G,/ | C3/4 C/4 C D | E3/4 E/4 E3/ E/ | D/ E/ F B, | D C z/ G,/ |
    C3/4 C/4 C D | E3/4 E/4 E3/ E/ | D/ E/ F B, | D C z/ G/ |
    G/ E/ A3/ G/ | G/ F/ F3/ F/ | F/ D/ G3/ F/ | F/ E/ E z/ G,/ |
    C3/4 C/4 C D | E3/4 E/4 E3/ E/ | D/ E/ F B, | D C z/ |`,
  chords: `
    C C G7 | C | Dm G7 | G7 C C | C C G7 | C | Dm G7 | G7 C C |
    C F F | G7 | G7 | C | C C G7 | C | Dm G7 | G7 C C |`,
};

const theFirstNoel: Carol = {
  name: "The First Noel",
  bpm: 100,
  beats: 3,
  shift: 2,
  bells: 0,
  tune: `
    E/ D/ | C3/ D/ E/ F/ | G2 A/ B/ | c B A | G2 A/ B/ |
    c B A | G A B | c G F | E2 E/ D/ |
    C3/ D/ E/ F/ | G2 A/ B/ | c B A | G2 A/ B/ |
    c B A | G A B | c G F | E2 E/ D/ |
    C3/ D/ E/ F/ | G2 c/ B/ | A2 A | G3 |
    c B A | G A B | c G F | E2 |`,
  chords: `
    C | C G | C G F | C G | C G F | C F G | C G G7 | C |
    C | C G | C G F | C G | C G F | C F G | C G G7 | C |
    C | C | F | C | C G F | C F G | C G G7 | C |`,
};

const godRestYe: Carol = {
  name: "God Rest Ye Merry, Gentlemen",
  bpm: 116,
  beats: 4,
  shift: 5,
  bells: 2,
  tune: `
    A, | A, E E D | C B, A, G, | A, B, C D | E3 A, |
    A, E E D | C B, A, G, | A, B, C D | E3 E |
    F D E F | G A E D | C A, B, C | D2 C D |
    E2 F E | E D C B, | A,2 C/ B,/ A, | D2 C D |
    E F G A | E D C B, | A,3 |`,
  chords: `
    Am Am Am Dm | Am Em Am G | Am E Am Dm | E E E Am |
    Am Am Am Dm | Am Em Am G | Am E Am Dm | E |
    Dm | C F Am Dm | Am Am E Am | Dm Dm C G |
    C C F C | Am Dm Am E | Am | Dm Dm C G |
    C F C Am | Am Dm Am E | Am |`,
};

const harkTheHerald: Carol = {
  name: "Hark! The Herald Angels Sing",
  bpm: 104,
  beats: 4,
  shift: 5,
  bells: 1,
  tune: `
    G, C C3/ B,/ | C E E D | G G G3/ F/ | E D E2 |
    G, C C3/ B,/ | C E E D | G D D3/ B,/ | B, A, G,2 |
    G G G C | F E E D | G G G C | F E E D |
    A A A G | F E F2 | D E/ F/ G3/ C/ | C D E2 |
    A3/ A/ A G | F E F2 | D E/ F/ G3/ C/ | C D C2 |`,
  chords: `
    C C C G | C C C G | C C G7 G7 | C G C C |
    C C C G | C C C G | G | G D7 G G |
    C | F C C G | C | F C C G |
    F F F C | F C F F | G G C C | C G C C |
    F F F C | F C F F | G G C C | C G7 C C |`,
};

const angelsWeHaveHeard: Carol = {
  name: "Angels We Have Heard on High",
  bpm: 108,
  beats: 4,
  shift: 5,
  bells: 1,
  tune: `
    E E E G | G3/ F/ E2 | E D E G | E3/ D/ C2 |
    E E E G | G3/ F/ E2 | E D E G | E3/ D/ C2 |
    G2 A/ G/ F/ E/ | F2 G/ F/ E/ D/ | E2 F/ E/ D/ C/ | D3/ G,/ G,2 |
    C D E F | E2 D2 |
    G2 A/ G/ F/ E/ | F2 G/ F/ E/ D/ | E2 F/ E/ D/ C/ | D3/ G,/ G,2 |
    C D E F | E2 D2 | C4 |`,
  chords: `
    C | G7 C | C G C C | C G7 C C |
    C | G7 C | C G C C | C G7 C C |
    C Am | Dm G7 | C F | G | C G C F | C G |
    C Am | Dm G7 | C F | G | C G C F | C G | C |`,
};

export const CAROLS: readonly Carol[] = [
  jingleBells,
  deckTheHalls,
  weWishYou,
  silentNight,
  joyToTheWorld,
  oChristmasTree,
  theFirstNoel,
  godRestYe,
  harkTheHerald,
  angelsWeHaveHeard,
];
