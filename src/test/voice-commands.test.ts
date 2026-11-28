import { describe, expect, it } from "vitest";
import { commandForSpeech, languageForSpeech, navigationForCommand } from "@/lib/voice-commands";

describe("spoken language selection", () => {
  it.each([
    ["తెలుగు", "te"],
    ["1", "te"],
    ["Option 1", "te"],
    ["ఒకటి", "te"],
    ["English", "en"],
    ["2", "en"],
    ["Option 2", "en"],
    ["రెండు", "en"],
    ["தமிழ்", "ta"],
    ["3", "ta"],
    ["Option 3", "ta"],
    ["மூன்று", "ta"],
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
    ["Green", "yes"],
    ["అవును", "yes"],
    ["ఆకుపచ్చ", "yes"],
    ["हाँ", "yes"],
    ["ஆம்", "yes"],
    ["பச்சை", "yes"],
    ["No", "no"],
    ["Red", "no"],
    ["కాదు", "no"],
    ["ఎరుపు", "no"],
    ["नहीं", "no"],
    ["இல்லை", "no"],
    ["சிவப்பு", "no"],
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
