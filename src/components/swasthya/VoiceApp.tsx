import { useServerFn } from "@tanstack/react-start";
import {
  Check,
  Ear,
  HeartPulse,
  Languages,
  LogOut,
  Mic,
  MicOff,
  Phone,
  RotateCcw,
  Siren,
  Stethoscope,
  Volume2,
  VolumeX,
  WifiOff,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { base64ToObjectUrl, getPlayer, type SpeechItem } from "@/lib/audio-player";
import { showsEmergencyCall, type Urgency } from "@/lib/health-answer";
import {
  EMERGENCY_NUMBERS,
  LANGUAGES,
  LANG_ORDER,
  WELCOME_EN,
  type LangCode,
  type SpokenPromptKey,
} from "@/lib/languages";
import { isEmptyTranscript } from "@/lib/recording";
import { askHealthQuestion, speakText, transcribeSpeech } from "@/lib/voice.functions";
import { blobToBase64, useVoiceRecorder } from "@/hooks/use-voice-recorder";
import { BigButton, MicButton, SpeakingWave, ThinkingDots } from "./ui";

type Step = "welcome" | "ask" | "listening" | "transcribing" | "confirm" | "thinking" | "answer" | "goodbye";
type NoticeKind = "noise" | "unclear" | "noSpeech" | "micError" | "netError";

interface Answer {
  text: string;
  urgency: Urgency;
}

const NOTICE_ICON: Record<NoticeKind, typeof Ear> = {
  noise: VolumeX,
  unclear: Ear,
  noSpeech: Ear,
  micError: MicOff,
  netError: WifiOff,
};

const LANG_GLYPH: Record<LangCode, string> = { te: "తె", hi: "हि", ta: "த", en: "En" };

export function VoiceApp() {
  const [step, setStep] = useState<Step>("welcome");
  const [lang, setLang] = useState<LangCode | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [notice, setNotice] = useState<NoticeKind | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const recorder = useVoiceRecorder();
  const questionAudio = useRef<Promise<string | null> | null>(null);
  const answerAudio = useRef<Promise<string | null> | null>(null);

  const transcribeFn = useServerFn(transcribeSpeech);
  const askFn = useServerFn(askHealthQuestion);
  const speakFn = useServerFn(speakText);

  useEffect(() => {
    const off = getPlayer().onSpeakingChange(setSpeaking);
    return () => {
      off();
    };
  }, []);

  // Try to greet on open; phones usually block sound until the first tap, so the mic replays it.
  useEffect(() => {
    const t = setTimeout(() => {
      void getPlayer().sequence("en", [{ kind: "prompt", key: "welcome", text: WELCOME_EN }]);
    }, 400);
    return () => clearTimeout(t);
  }, []);

  const say = useCallback(
    (l: LangCode, items: (SpokenPromptKey | SpeechItem)[]) =>
      getPlayer().sequence(
        l,
        items.map((it) =>
          typeof it === "string" ? { kind: "prompt" as const, key: it, text: LANGUAGES[l][it] } : it,
        ),
      ),
    [],
  );

  const liveSpeech = useCallback(
    async (text: string, l: LangCode): Promise<string | null> => {
      try {
        const res = await speakFn({ data: { text, lang: l } });
        return res.ok ? base64ToObjectUrl(res.data.base64, res.data.mime) : null;
      } catch {
        return null;
      }
    },
    [speakFn],
  );

  const showNotice = useCallback(
    (l: LangCode, kind: NoticeKind) => {
      setNotice(kind);
      setStep("ask");
      void say(l, [kind]);
    },
    [say],
  );

  const selectLanguage = (l: LangCode) => {
    const player = getPlayer();
    player.unlock();
    setLang(l);
    setNotice(null);
    setQuestion("");
    setAnswer(null);
    setStep("ask");
    void player.preloadPrompts(l);
    void say(l, ["selected", "askPrompt"]);
  };

  const listen = async () => {
    if (!lang) return;
    const l = lang;
    const player = getPlayer();
    player.unlock();
    player.stop();
    setNotice(null);

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      showNotice(l, "netError");
      return;
    }

    setStep("listening");
    let rec;
    try {
      rec = await recorder.record();
    } catch (error) {
      void error;
      showNotice(l, "micError");
      return;
    }

    if (rec.verdict !== "ok") {
      showNotice(l, rec.verdict);
      return;
    }

    setStep("transcribing");
    let text = "";
    try {
      const audioBase64 = await blobToBase64(rec.blob);
      const res = await transcribeFn({ data: { audioBase64, mime: rec.mime, lang: l } });
      if (!res.ok) {
        showNotice(l, "netError");
        return;
      }
      text = res.data.text;
    } catch {
      showNotice(l, "netError");
      return;
    }

    if (isEmptyTranscript(text)) {
      showNotice(l, "noise");
      return;
    }

    setQuestion(text);
    setStep("confirm");
    questionAudio.current = liveSpeech(text, l);
    void say(l, ["understood", { kind: "live", url: questionAudio.current, text }, "isCorrect"]);
  };

  const confirmYes = async () => {
    if (!lang) return;
    const l = lang;
    getPlayer().unlock();
    setStep("thinking");
    void say(l, ["thinking"]);
    try {
      const res = await askFn({ data: { question, lang: l } });
      if (!res.ok) {
        showNotice(l, "netError");
        return;
      }
      if (res.data.status === "unclear" || !res.data.answer) {
        showNotice(l, "unclear");
        return;
      }
      const a = { text: res.data.answer, urgency: res.data.urgency };
      setAnswer(a);
      setStep("answer");
      answerAudio.current = liveSpeech(a.text, l);
      void say(l, [{ kind: "live", url: answerAudio.current, text: a.text }, "anotherPrompt"]);
    } catch {
      showNotice(l, "netError");
    }
  };

  const replayAnswer = () => {
    if (!lang || !answer || !answerAudio.current) return;
    void say(lang, [{ kind: "live", url: answerAudio.current, text: answer.text }]);
  };

  const replayQuestion = () => {
    if (!lang || !questionAudio.current) return;
    void say(lang, [{ kind: "live", url: questionAudio.current, text: question }]);
  };

  const askAnother = () => {
    if (!lang) return;
    getPlayer().unlock();
    setQuestion("");
    setAnswer(null);
    setNotice(null);
    setStep("ask");
    void say(lang, ["askPrompt"]);
  };

  const exit = () => {
    if (!lang) return;
    setStep("goodbye");
    void say(lang, ["goodbye"]);
  };

  const backToLanguages = () => {
    recorder.stop();
    getPlayer().stop();
    setStep("welcome");
    setNotice(null);
  };

  const t = lang ? LANGUAGES[lang] : null;
  // English hints under each button; not needed when the app is already in English.
  const sub = (english: string) => (lang === "en" ? undefined : english);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-28 pt-5" lang={lang ?? "en"}>
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2" lang="en">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <HeartPulse className="size-6" />
          </span>
          <span className="font-display text-2xl font-extrabold tracking-tight">Swasthya Voice</span>
        </div>
        {t && step !== "welcome" && (
          <button
            type="button"
            onClick={backToLanguages}
            className="flex items-center gap-2 rounded-full border-2 border-border bg-card px-4 py-2 text-lg font-bold"
            aria-label={t.changeLanguage}
          >
            <Languages className="size-5" />
            {t.name}
          </button>
        )}
      </header>

      {step === "welcome" && <Welcome onSelect={selectLanguage} />}

      {t && lang && (step === "ask" || step === "listening" || step === "transcribing") && (
        <section className="flex flex-1 flex-col items-center justify-center gap-8 py-6 text-center animate-rise">
          <h1 className="text-3xl font-bold leading-snug">
            {step === "listening" ? t.listening : step === "transcribing" ? t.processing : t.askTitle}
          </h1>

          {step === "transcribing" ? (
            <div className="flex size-52 items-center justify-center rounded-full bg-secondary">
              <ThinkingDots />
            </div>
          ) : (
            <MicButton
              state={step === "listening" ? "listening" : "idle"}
              level={recorder.level}
              onPress={step === "listening" ? recorder.stop : listen}
              label={step === "listening" ? t.tapToStop : t.askTitle}
            />
          )}

          <p className="min-h-8 text-xl font-semibold text-muted-foreground">
            {step === "listening" ? t.tapToStop : null}
          </p>

          {notice && step === "ask" && <Notice kind={notice} text={t[notice]} />}
        </section>
      )}

      {t && step === "confirm" && (
        <section className="flex flex-1 flex-col justify-center gap-6 py-6 animate-rise">
          <p className="text-center text-2xl font-bold text-muted-foreground">{t.understood}</p>
          <button
            type="button"
            onClick={replayQuestion}
            className="flex w-full items-start gap-4 rounded-3xl border-2 border-border bg-card p-6 text-left shadow-soft"
          >
            <Volume2 className="mt-1 size-8 shrink-0 text-primary" />
            <span className="text-2xl font-bold leading-relaxed">“{question}”</span>
          </button>
          <h1 className="text-center text-3xl font-extrabold">{t.isCorrect}</h1>
          <div className="flex flex-col gap-4">
            <BigButton tone="yes" icon={<Check strokeWidth={3} />} label={t.yes} sublabel={sub("Yes")} onClick={confirmYes} />
            <BigButton
              tone="again"
              icon={<Mic strokeWidth={2.5} />}
              label={t.speakAgain}
              sublabel={sub("Speak Again")}
              onClick={listen}
            />
          </div>
        </section>
      )}

      {t && step === "thinking" && (
        <section className="flex flex-1 flex-col items-center justify-center gap-8 py-6 text-center animate-rise">
          <div className="flex size-52 items-center justify-center rounded-full bg-secondary">
            <ThinkingDots />
          </div>
          <h1 className="text-3xl font-bold leading-snug">{t.thinking}</h1>
          <p className="text-xl text-muted-foreground">“{question}”</p>
        </section>
      )}

      {t && answer && step === "answer" && (
        <section className="flex flex-1 flex-col gap-5 py-6 animate-rise">
          {showsEmergencyCall(answer) && (
            <div className="flex flex-col gap-3 rounded-3xl bg-urgent-soft p-5" role="alert">
              <div className="flex items-center gap-3 text-urgent">
                <Siren className="size-9 shrink-0" />
                <span className="text-2xl font-extrabold">{t.urgent}</span>
              </div>
              {EMERGENCY_NUMBERS.map((num) => (
                <a
                  key={num}
                  href={`tel:${num}`}
                  className="flex min-h-16 items-center justify-center gap-3 rounded-2xl bg-urgent px-4 text-center text-2xl font-extrabold text-urgent-foreground"
                >
                  <Phone className="size-7 shrink-0" /> {num === "112" ? t.call112 : t.call108}
                </a>
              ))}
            </div>
          )}

          {answer.urgency === "see_doctor" && (
            <div className="flex items-center gap-3 rounded-3xl bg-notice p-5 text-notice-foreground" role="status">
              <Stethoscope className="size-9 shrink-0" />
              <span className="text-2xl font-extrabold">{t.seeDoctor}</span>
            </div>
          )}

          <div className="rounded-3xl border-2 border-border bg-card p-6 shadow-soft">
            <p className="mb-3 text-lg font-bold text-muted-foreground">
              {t.youAsked}: “{question}”
            </p>
            <p className="text-2xl font-semibold leading-relaxed">{answer.text}</p>
            <button
              type="button"
              onClick={replayAnswer}
              className="mt-5 flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-secondary text-xl font-bold text-secondary-foreground"
            >
              <Volume2 className="size-7" /> {t.playAgain}
            </button>
          </div>

          <p className="px-2 text-center text-base text-muted-foreground">{t.disclaimer}</p>

          <div className="mt-auto flex flex-col gap-4">
            <BigButton
              tone="yes"
              icon={<Mic strokeWidth={2.5} />}
              label={t.askAnother}
              sublabel={sub("Ask Another Question")}
              onClick={askAnother}
            />
            <BigButton tone="neutral" size="md" icon={<LogOut />} label={t.exit} sublabel={sub("Exit")} onClick={exit} />
          </div>
        </section>
      )}

      {t && step === "goodbye" && (
        <section className="flex flex-1 flex-col items-center justify-center gap-8 py-6 text-center animate-rise">
          <span className="flex size-40 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-mic">
            <HeartPulse className="size-20" />
          </span>
          <h1 className="text-3xl font-extrabold leading-snug">{t.goodbye}</h1>
          <BigButton tone="neutral" icon={<RotateCcw />} label={t.startAgain} sublabel={sub("Start again")} onClick={backToLanguages} />
        </section>
      )}

      {speaking && t && step !== "welcome" && (
        <button
          type="button"
          onClick={() => getPlayer().stop()}
          className="fixed bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full bg-foreground px-5 py-3 text-lg font-bold text-background shadow-soft"
        >
          <SpeakingWave />
          {t.speaking}
          <span className="rounded-full bg-background/20 px-3 py-0.5 text-base">{t.stop}</span>
        </button>
      )}
    </main>
  );
}

function Welcome({ onSelect }: { onSelect: (l: LangCode) => void }) {
  const playWelcome = () => {
    const p = getPlayer();
    p.unlock();
    void p.sequence("en", [{ kind: "prompt", key: "welcome", text: WELCOME_EN }]);
  };
  return (
    <section className="flex flex-1 flex-col items-center gap-7 pt-8 text-center animate-rise" lang="en">
      <MicButton state="idle" onPress={playWelcome} label="Hear welcome message" size="lg" />
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold leading-tight">Welcome to Swasthya Voice</h1>
        <p className="text-xl font-semibold text-muted-foreground">Please select your language.</p>
      </div>
      <div className="flex w-full flex-col gap-4">
        {LANG_ORDER.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => onSelect(code)}
            className="flex min-h-24 w-full items-center gap-5 rounded-3xl border-2 border-border bg-card px-5 text-left shadow-soft transition-transform active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
          >
            <span
              lang={code}
              className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-3xl font-extrabold text-primary-foreground"
            >
              {LANG_GLYPH[code]}
            </span>
            <span className="flex flex-col justify-center">
              <span lang={code} className="text-3xl font-extrabold leading-normal">
                {LANGUAGES[code].name}
              </span>
              {LANGUAGES[code].englishName !== LANGUAGES[code].name && (
                <span className="text-lg font-semibold text-muted-foreground">{LANGUAGES[code].englishName}</span>
              )}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function Notice({ kind, text }: { kind: NoticeKind; text: string }) {
  const Icon = NOTICE_ICON[kind];
  const strong = kind === "netError" || kind === "micError";
  return (
    <div
      role="alert"
      className={
        strong
          ? "flex w-full items-start gap-4 rounded-3xl bg-urgent-soft p-5 text-left text-urgent"
          : "flex w-full items-start gap-4 rounded-3xl bg-notice p-5 text-left text-notice-foreground"
      }
    >
      <Icon className="mt-1 size-8 shrink-0" />
      <p className="text-xl font-bold leading-snug">{text}</p>
    </div>
  );
}
