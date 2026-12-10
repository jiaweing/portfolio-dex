/** The parts of a SpeechSynthesisVoice the ranking reads */
export interface VoiceLike {
  name: string;
  lang: string;
  localService: boolean;
  default: boolean;
}

const NATURAL = /natural|neural/i;
const PREMIUM = /premium|enhanced/i;
const US_ENGLISH = /^en[-_]us/i;

/** Higher is better: on-device first, then the newer natural sounding
    voices systems ship (Microsoft "Natural", Apple "Premium"/"Enhanced") */
function score(voice: VoiceLike) {
  let points = 0;
  if (voice.localService) {
    points += 8;
  }
  if (NATURAL.test(voice.name)) {
    points += 4;
  }
  if (PREMIUM.test(voice.name)) {
    points += 3;
  }
  if (US_ENGLISH.test(voice.lang)) {
    points += 1;
  }
  if (voice.default) {
    points += 0.5;
  }
  return points;
}

/** The best English voice, else the first voice, else null */
export function bestVoice<T extends VoiceLike>(voices: T[]): T | null {
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  if (english.length === 0) {
    return voices[0] ?? null;
  }
  return english.reduce((best, voice) =>
    score(voice) > score(best) ? voice : best
  );
}
