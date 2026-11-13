import { describe, expect, it } from "vitest";
import { classifyRecording, isEmptyTranscript, isSpeechFrame } from "@/lib/recording";

describe("recording rules", () => {
  it("treats a recording with almost no voice as 'no speech'", () => {
    expect(classifyRecording({ speechMs: 100, noiseFloor: 0.005 })).toBe("noSpeech");
  });

  it("treats a loud constant background as 'too noisy'", () => {
    expect(classifyRecording({ speechMs: 2000, noiseFloor: 0.1 })).toBe("noise");
  });

  it("accepts a clear spoken question", () => {
    expect(classifyRecording({ speechMs: 1500, noiseFloor: 0.01 })).toBe("ok");
  });

  it("only counts frames clearly louder than the background as speech", () => {
    expect(isSpeechFrame(0.03, 0.02)).toBe(false);
    expect(isSpeechFrame(0.06, 0.02)).toBe(true);
  });

  it("flags an empty recognition result", () => {
    expect(isEmptyTranscript(" . ")).toBe(true);
    expect(isEmptyTranscript("నాకు తలనొప్పి")).toBe(false);
  });
});
