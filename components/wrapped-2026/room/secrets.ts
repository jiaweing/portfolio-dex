/* The room's secrets: things that only happen if you do something nobody
   told you to. Shared by the scene and the room's interface, so the
   interface can count them and give its hints without loading three.js. */

export const SECRETS = [
  {
    id: "knock",
    name: "Knock knock",
    hint: "Knock on wood. Three times, quickly.",
    found: "Three knocks on the desk. Somebody knocked back, and left dinner.",
  },
  {
    id: "bass",
    name: "Bass drop",
    hint: "The little speaker by the bed can go a lot louder than that.",
    found: "Three taps on the speaker and the whole room danced.",
  },
  {
    id: "float",
    name: "Zero gravity",
    hint: "Grab the room and give it a good shake.",
    found: "Shook the room so hard that gravity let go.",
  },
  {
    id: "grow",
    name: "Caffeinated",
    hint: "The plant looks thirsty, and the cup is right there.",
    found: "Watered the plant with coffee. It has not slept since.",
  },
  {
    id: "spill",
    name: "Spilled it",
    hint: "A cup that close to a keyboard is asking for it.",
    found: "Coffee on the keyboard. The screens did not take it well.",
  },
  {
    id: "duck",
    name: "Rubber duck",
    hint: "Every programmer keeps one. This one hides up high, behind an elephant.",
    found: "Found the debugging duck. It has heard things.",
  },
  {
    id: "woods",
    name: "Further in",
    hint: "Slide the wardrobe open, then push past the shirts.",
    found: "Behind the shirts there is a lamp post, and it is snowing.",
  },
] as const;

/** The dance: seconds a beat, and how many beats. The room hops to it and
    the sound is written to it, so both read it from here. */
export const DANCE = { beat: 0.48, beats: 16 };

export type SecretId = (typeof SECRETS)[number]["id"];
export const SECRET_IDS = SECRETS.map((s) => s.id);
export const SECRET_COUNT = SECRETS.length;
export const secretOf = (id: SecretId) =>
  SECRETS.find((s) => s.id === id) ?? SECRETS[0];
