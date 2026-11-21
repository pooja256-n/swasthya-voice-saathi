import { describe, expect, it } from "vitest";
import { commandForSpeech, languageForSpeech, navigationForCommand } from "@/lib/voice-commands";

describe("spoken language selection", () => {
  it.each([
    ["తెలుగు", "te"],
    ["हिन्दी", "hi"],
    ["தமிழ்", "ta"],
    ["English", "en"],
    ["I want Telugu", "te"],
  ] as const)("recognises %s", (speech, lang) => {
    expect(languageForSpeech(speech)).toBe(lang);
  });

  it("does not guess when no language was said", () => {
    expect(languageForSpeech("my head hurts")).toBeNull();
  });
});

describe("voice commands", () => {
  it.each([
    ["Yes", "yes"],
    ["అవును", "yes"],
    ["हाँ", "yes"],
    ["ஆம்", "yes"],
    ["No", "no"],
    ["కాదు", "no"],
    ["नहीं", "no"],
    ["இல்லை", "no"],
    ["Repeat", "repeat"],
    ["మళ్ళీ వినిపించు", "repeat"],
    ["फिर से सुनाओ", "repeat"],
    ["மீண்டும் சொல்லுங்கள்", "repeat"],
    ["Go back", "back"],
    ["వెనక్కి", "back"],
    ["वापस", "back"],
    ["பின்னால்", "back"],
    ["Exit", "exit"],
  ] as const)("recognises %s as %s", (speech, command) => {
    expect(commandForSpeech(speech)).toBe(command);
  });

  it("does not invent a command for unrelated speech", () => {
    expect(commandForSpeech("I have a fever")).toBe("unknown");
  });
});

describe("voice navigation", () => {
  it("submits a confirmed question only after Yes", () => {
    expect(navigationForCommand("confirm", "yes")).toBe("submit");
  });

  it("lets No record the question again", () => {
    expect(navigationForCommand("confirm", "no")).toBe("ask");
  });

  it("uses Yes for another question and No to exit after an answer", () => {
    expect(navigationForCommand("answer", "yes")).toBe("ask");
    expect(navigationForCommand("answer", "no")).toBe("goodbye");
  });

  it("replays the current step for Repeat", () => {
    expect(navigationForCommand("answer", "repeat")).toBe("stay");
  });

  it("goes to the previous step for Go back", () => {
    expect(navigationForCommand("ask", "back")).toBe("welcome");
    expect(navigationForCommand("confirm", "back")).toBe("ask");
    expect(navigationForCommand("answer", "back")).toBe("confirm");
  });
});
