import { LANGUAGES, type LangCode } from "./languages";

type Failure = "micError" | "netError" | "noSpeech" | "unclear";
export type SpeechResult = { text: string; error: Failure | null };
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  onspeechend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

export const MAX_RECOGNITION_RETRIES = 1;
export function shouldRetryRecognition(failures: number): boolean {
  return failures <= MAX_RECOGNITION_RETRIES;
}

/** One bounded, cancellable browser session; no app server or API keys. */
export class BrowserSpeech {
  private cancel: (() => void) | null = null;
  stop = () => { this.cancel?.(); };
  readonly level = 0;

  record = (lang: LangCode | null): Promise<SpeechResult> => {
    this.stop();
    const browser = window as SpeechWindow;
    const Constructor = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Constructor) return Promise.resolve({ text: "", error: "micError" });
    return new Promise((resolve) => {
      const recognition = new Constructor();
      recognition.lang = LANGUAGES[lang ?? "en"].bcp47;
      recognition.continuous = false;
      recognition.interimResults = false;
      let settled = false;
      let timer: ReturnType<typeof setTimeout>;
      const finish = (result: SpeechResult) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        recognition.onspeechend = null;
        this.cancel = null;
        try { recognition.abort(); } catch { /* Already ended. */ }
        resolve(result);
      };
      this.cancel = () => finish({ text: "", error: "noSpeech" });
      timer = setTimeout(() => finish({ text: "", error: "noSpeech" }), 12000);
      recognition.onresult = (event) => {
        const text = Array.from(event.results).map((result) => result[0]?.transcript ?? "").join(" ").trim();
        finish({ text, error: text ? null : "noSpeech" });
      };
      recognition.onerror = (event) => finish({ text: "", error:
        event.error === "network" ? "netError" :
        event.error === "no-speech" ? "noSpeech" :
        event.error === "not-allowed" || event.error === "service-not-allowed" || event.error === "audio-capture" ? "micError" : "unclear",
      });
      recognition.onspeechend = () => { try { recognition.stop(); } catch { /* Ended. */ } };
      recognition.onend = () => finish({ text: "", error: "noSpeech" });
      try { recognition.start(); } catch { finish({ text: "", error: "micError" }); }
    });
  };
}