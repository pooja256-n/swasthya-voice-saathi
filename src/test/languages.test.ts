import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LANG_ORDER, SPOKEN_PROMPT_KEYS, isLangCode, promptAudioUrl } from "@/lib/languages";

describe("languages", () => {
  it("offers Telugu, Hindi, Tamil and English", () => {
    expect(LANG_ORDER).toEqual(["te", "hi", "ta", "en"]);
    expect(isLangCode("en")).toBe(true);
  });

  it("has a pre-recorded voice file for every fixed prompt in every language", () => {
    for (const lang of LANG_ORDER) {
      for (const key of SPOKEN_PROMPT_KEYS) {
        expect(existsSync(`public${promptAudioUrl(lang, key)}`), `${lang}/${key}`).toBe(true);
      }
    }
  });
});
