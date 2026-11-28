import { afterEach, describe, expect, it, vi } from "vitest";
import { BrowserSpeech, shouldRetryRecognition } from "@/lib/browser-speech";

describe("free browser recognition", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
  it("retries exactly once, then requires tap fallback", () => {
    expect(shouldRetryRecognition(1)).toBe(true);
    expect(shouldRetryRecognition(2)).toBe(false);
    expect(shouldRetryRecognition(3)).toBe(false);
  });
  it("returns a usable failure when recognition is not supported", async () => {
    vi.stubGlobal("window", {});
    expect(await new BrowserSpeech().record("en")).toEqual({ text: "", error: "micError" });
  });
  it("uses a single session, handles network errors, and releases the microphone", async () => {
    let aborts = 0;
    class FakeRecognition {
      lang = ""; continuous = true; interimResults = true;
      onerror: ((event: { error: string }) => void) | null = null;
      abort() { aborts++; }
      start() {
        expect(this.lang).toBe("ta-IN");
        expect(this.continuous).toBe(false);
        this.onerror?.({ error: "network" });
      }
    }
    vi.stubGlobal("window", { SpeechRecognition: FakeRecognition });
    expect(await new BrowserSpeech().record("ta")).toEqual({ text: "", error: "netError" });
    expect(aborts).toBe(1);
  });
  it("ends an unattended microphone session after 12 seconds", async () => {
    vi.useFakeTimers();
    const abort = vi.fn();
    class SilentRecognition { start() {} abort = abort; }
    vi.stubGlobal("window", { SpeechRecognition: SilentRecognition });
    const result = new BrowserSpeech().record("te");
    await vi.advanceTimersByTimeAsync(12000);
    expect(await result).toEqual({ text: "", error: "noSpeech" });
    expect(abort).toHaveBeenCalledOnce();
  });
});