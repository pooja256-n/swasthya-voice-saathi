import { describe, expect, it } from "vitest";
import {
  APP_NAME,
  EMERGENCY_NUMBERS,
  LANGUAGES,
  LANG_ORDER,
  WELCOME_TOUR_PROMPTS,
  isPrimaryLangCode,
} from "@/lib/languages";

describe("languages", () => {
  it("offers Option 1 Telugu, Option 2 English, Option 3 Tamil in exact order", () => {
    expect(APP_NAME).toBe("Swasthya Voice Saathi");
    expect(LANG_ORDER).toEqual(["te", "en", "ta"]);
    expect(isPrimaryLangCode("te")).toBe(true);
    expect(isPrimaryLangCode("en")).toBe(true);
    expect(isPrimaryLangCode("ta")).toBe(true);
    expect(isPrimaryLangCode("hi")).toBe(false);
  });

  it("speaks the exact opening welcome tour prompts in order", () => {
    expect(WELCOME_TOUR_PROMPTS.welcomeIntro).toBe(
      "Welcome to Swasthya Voice Saathi. Listen carefully to the language options.",
    );
    expect(WELCOME_TOUR_PROMPTS.option1).toBe("Option 1, Telugu.");
    expect(WELCOME_TOUR_PROMPTS.option2).toBe("Option 2, English.");
    expect(WELCOME_TOUR_PROMPTS.option3).toBe("Option 3, Tamil.");
    expect(WELCOME_TOUR_PROMPTS.whichLanguage).toBe(
      "Which language would you like? Say 1 for Telugu, 2 for English or 3 for Tamil. You can also say the language name.",
    );
  });

  it("includes exact Green/Red explanation and honest uncertainty copy in English", () => {
    expect(LANGUAGES.en.greenRedExplain).toContain("Green means YES. Red means NO.");
    expect(LANGUAGES.en.tryAgainLang).toBe("No problem. Let's try again.");
    expect(LANGUAGES.en.uncertainGeneral).toBe(
      "I'm sorry. I don't have enough reliable information to answer this safely. Please consult a qualified doctor.",
    );
    expect(LANGUAGES.en.uncertainTreatment).toBe(
      "I don't have enough reliable information to recommend a treatment. Please consult a qualified doctor.",
    );
    expect([...EMERGENCY_NUMBERS].sort()).toEqual(["108", "112"]);
  });
});
