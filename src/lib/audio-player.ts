// One shared audio element (so mobile browsers allow playback after the first tap),
// a cache of prompt audio, and cancellable playback sequences.
import {
  LANGUAGES,
  SPOKEN_PROMPT_KEYS,
  WELCOME_TOUR_KEYS,
  promptAudioUrl,
  type LangCode,
} from "./languages";

type Listener = (speaking: boolean) => void;
type BlockedListener = (blocked: boolean) => void;

const SILENT_WAV =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";

class AudioPlayer {
  private el: HTMLAudioElement | null = null;
  private cache = new Map<string, string>();
  private generation = 0;
  private listeners = new Set<Listener>();
  private blockedListeners = new Set<BlockedListener>();
  private unlocked = false;
  private resolveCurrent: (() => void) | null = null;
  private autoplayBlocked = false;

  private audio(): HTMLAudioElement {
    if (!this.el) {
      this.el = new Audio();
      this.el.preload = "auto";
    }
    return this.el;
  }

  onSpeakingChange(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  onAutoplayBlockedChange(fn: BlockedListener) {
    this.blockedListeners.add(fn);
    return () => this.blockedListeners.delete(fn);
  }

  private emit(speaking: boolean) {
    this.listeners.forEach((fn) => fn(speaking));
  }

  private setBlocked(blocked: boolean) {
    if (this.autoplayBlocked === blocked) return;
    this.autoplayBlocked = blocked;
    this.blockedListeners.forEach((fn) => fn(blocked));
  }

  /** Call inside a tap handler so later (async) playback is allowed on phones. */
  unlock() {
    this.setBlocked(false);
    if (this.unlocked) return;
    this.unlocked = true;
    const el = this.audio();
    el.src = SILENT_WAV;
    void el.play().catch(() => undefined);
  }

  async preloadWelcomeTour() {
    await Promise.all(WELCOME_TOUR_KEYS.map((key) => this.resolve(promptAudioUrl("en", key)).catch(() => undefined)));
  }

  async preloadPrompts(lang: LangCode) {
    await Promise.all(SPOKEN_PROMPT_KEYS.map((key) => this.resolve(promptAudioUrl(lang, key)).catch(() => undefined)));
  }

  private async resolve(url: string): Promise<string> {
    const hit = this.cache.get(url);
    if (hit) return hit;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`audio ${res.status}`);
    const objectUrl = URL.createObjectURL(await res.blob());
    this.cache.set(url, objectUrl);
    return objectUrl;
  }

  /** Stops whatever is playing and cancels any queued sequence. */
  stop() {
    this.generation++;
    const el = this.el;
    if (el) {
      el.pause();
      el.removeAttribute("src");
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    this.resolveCurrent?.();
    this.resolveCurrent = null;
    this.emit(false);
  }

  private playUrl(src: string, gen: number): Promise<boolean> {
    return new Promise((resolve) => {
      if (gen !== this.generation) return resolve(true);
      const el = this.audio();
      const done = (ok: boolean) => {
        el.onended = null;
        el.onerror = null;
        this.resolveCurrent = null;
        resolve(ok);
      };
      this.resolveCurrent = () => done(true);
      el.onended = () => done(true);
      el.onerror = () => done(true);
      el.src = src;
      el.play()
        .then(() => {
          this.setBlocked(false);
        })
        .catch((err: unknown) => {
          const name = err instanceof Error ? err.name : "";
          if (name === "NotAllowedError") {
            this.setBlocked(true);
            done(false);
            return;
          }
          done(true);
        });
    });
  }

  private speakFallback(text: string, bcp47: string, gen: number): Promise<void> {
    return new Promise((resolve) => {
      if (gen !== this.generation) return resolve();
      const visualBeat = (ms: number) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (this.resolveCurrent === finish) this.resolveCurrent = null;
          resolve();
        };
        const timer = setTimeout(finish, ms);
        this.resolveCurrent = finish;
      };
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        visualBeat(750);
        return;
      }
      const voices = window.speechSynthesis.getVoices();
      const voice = voices.find((v) => v.lang.toLowerCase().startsWith(bcp47.slice(0, 2)));
      if (!voice && voices.length > 0) {
        visualBeat(750);
        return;
      }
      let settled = false;
      let started = false;
      let startGuard: ReturnType<typeof setTimeout> | null = null;
      let maxGuard: ReturnType<typeof setTimeout> | null = null;
      let beatTimer: ReturnType<typeof setTimeout> | null = null;
      const done = () => {
        if (settled) return;
        settled = true;
        if (startGuard) clearTimeout(startGuard);
        if (maxGuard) clearTimeout(maxGuard);
        if (beatTimer) clearTimeout(beatTimer);
        if (this.resolveCurrent === done) this.resolveCurrent = null;
        resolve();
      };
      const u = new SpeechSynthesisUtterance(text);
      u.lang = bcp47;
      u.rate = 1;
      if (voice) u.voice = voice;
      u.onstart = () => {
        started = true;
        if (startGuard) clearTimeout(startGuard);
      };
      u.onend = done;
      u.onerror = () => {
        if (started || gen !== this.generation) {
          done();
          return;
        }
        // Keep a brief visual beat so sequential highlights remain visible when TTS is unavailable.
        beatTimer = setTimeout(done, 750);
      };
      this.resolveCurrent = done;
      startGuard = setTimeout(() => {
        if (!started) done();
      }, 900);
      maxGuard = setTimeout(done, Math.max(4000, text.length * 120));
      window.speechSynthesis.speak(u);
    });
  }

  /**
   * Plays items in order. Each item is a prompt key (pre-recorded), or a promise of an audio URL
   * for live speech, with text for a device-voice fallback. Returns when finished or cancelled.
   */
  async sequence(lang: LangCode, items: SpeechItem[]): Promise<{ blocked: boolean }> {
    this.stop();
    const gen = this.generation;
    this.emit(true);
    for (const item of items) {
      if (gen !== this.generation) return { blocked: false };
      let src: string | null = null;
      try {
        if (item.kind === "prompt") src = await this.resolve(promptAudioUrl(lang, item.key));
        else src = await item.url;
      } catch {
        src = null;
      }
      if (gen !== this.generation) return { blocked: false };
      if (src) {
        const ok = await this.playUrl(src, gen);
        if (!ok) {
          if (gen === this.generation) this.emit(false);
          return { blocked: true };
        }
      } else {
        await this.speakFallback(item.text, LANGUAGES[lang].bcp47, gen);
      }
    }
    if (gen === this.generation) this.emit(false);
    return { blocked: false };
  }
}

export type SpeechItem =
  | { kind: "prompt"; key: string; text: string }
  | { kind: "live"; url: Promise<string | null>; text: string };

let player: AudioPlayer | null = null;
export function getPlayer(): AudioPlayer {
  if (!player) player = new AudioPlayer();
  return player;
}

export function base64ToObjectUrl(base64: string, mime: string): string {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: mime }));
}
