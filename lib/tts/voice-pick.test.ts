import { expect, test } from "bun:test";
import { bestVoice, type VoiceLike } from "./voice-pick";

const voice = (
  name: string,
  lang: string,
  localService: boolean,
  isDefault = false
): VoiceLike => ({ name, lang, localService, default: isDefault });

test("prefers an on-device natural English voice", () => {
  const picked = bestVoice([
    voice("Google US English", "en-US", false),
    voice("Microsoft David", "en-US", true, true),
    voice("Microsoft Aria Online (Natural)", "en-US", false),
    voice("Samantha (Enhanced)", "en-US", true),
    voice("Thomas", "fr-FR", true),
  ]);
  expect(picked?.name).toBe("Samantha (Enhanced)");
});

test("falls back to the first voice when none is English", () => {
  expect(bestVoice([voice("Thomas", "fr-FR", true)])?.name).toBe("Thomas");
  expect(bestVoice([])).toBeNull();
});
