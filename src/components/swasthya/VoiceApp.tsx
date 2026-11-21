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
  type LanguageStrings,
  type SpokenPromptKey,
} from "@/lib/languages";
import { isEmptyTranscript } from "@/lib/recording";
import { commandForSpeech, languageForSpeech, navigationForCommand } from "@/lib/voice-commands";
import { askHealthQuestion, speakText, transcribeSpeech } from "@/lib/voice.functions";
import { blobToBase64, useVoiceRecorder } from "@/hooks/use-voice-recorder";
import { BigButton, MicButton, SpeakingWave, ThinkingDots } from "./ui";

type Step = "welcome" | "ask" | "confirm" | "thinking" | "answer" | "goodbye";
type Capture = "idle" | "listening" | "transcribing";
type ListenPurpose = "language" | "question" | "command";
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
  const [capture, setCapture] = useState<Capture>("idle");
  const recorder = useVoiceRecorder();

  const flow = useRef(0);
  const stepRef = useRef<Step>("welcome");
  const langRef = useRef<LangCode | null>(null);
  const questionRef = useRef("");
  const answerRef = useRef<Answer | null>(null);
  const questionAudio = useRef<Promise<string | null> | null>(null);
  const answerAudio = useRef<Promise<string | null> | null>(null);

  const transcribeFn = useServerFn(transcribeSpeech);
  const askFn = useServerFn(askHealthQuestion);
  const speakFn = useServerFn(speakText);

  const setCurrentStep = (next: Step) => {
    stepRef.current = next;
    setStep(next);
  };
  const setCurrentLang = (next: LangCode | null) => {
    langRef.current = next;
    setLang(next);
  };
  const setCurrentQuestion = (next: string) => {
    questionRef.current = next;
    setQuestion(next);
  };
  const setCurrentAnswer = (next: Answer | null) => {
    answerRef.current = next;
    setAnswer(next);
  };
  const restartFlow = () => {
    flow.current += 1;
    recorder.stop();
    getPlayer().stop();
    setCapture("idle");
    return flow.current;
  };

  useEffect(() => {
    const off = getPlayer().onSpeakingChange(setSpeaking);
    const id = flow.current;
    const timer = setTimeout(() => void guideWelcome(id), 400);
    return () => {
      clearTimeout(timer);
      flow.current += 1;
      recorder.stop();
      getPlayer().stop();
      off();
    };
    // The welcome tour is intentionally started once, when the app opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const say = useCallback(
    (l: LangCode, items: (SpokenPromptKey | SpeechItem)[]) =>
      getPlayer().sequence(
        l,
        items.map((item) =>
          typeof item === "string"
            ? { kind: "prompt" as const, key: item, text: LANGUAGES[l][item] }
            : item,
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

  async function guideWelcome(id: number) {
    setCurrentStep("welcome");
    setCurrentLang(null);
    setCurrentQuestion("");
    setCurrentAnswer(null);
    questionAudio.current = null;
    answerAudio.current = null;
    setNotice(null);

    // The English welcome is followed by the same spoken choice in each native language.
    for (const code of ["en", "te", "hi", "ta"] as const) {
      if (id !== flow.current) return;
      const items: (SpokenPromptKey | SpeechItem)[] =
        code === "en"
          ? [{ kind: "prompt", key: "welcome", text: WELCOME_EN }, "languagePrompt"]
          : ["languagePrompt"];
      await say(code, items);
    }
    if (id === flow.current) await captureVoice("language", null, id);
  }

  async function guideAsk(id: number, l: LangCode) {
    if (id !== flow.current) return;
    setCurrentStep("ask");
    setNotice(null);
    await say(l, ["askPrompt"]);
    if (id === flow.current) await captureVoice("question", l, id);
  }

  async function guideConfirm(id: number, l: LangCode) {
    if (id !== flow.current || !questionRef.current) return;
    setCurrentStep("confirm");
    setNotice(null);
    questionAudio.current ??= liveSpeech(questionRef.current, l);
    await say(l, [
      "understood",
      { kind: "live", url: questionAudio.current, text: questionRef.current },
      "isCorrect",
      "confirmCommands",
    ]);
    if (id === flow.current) await captureVoice("command", l, id);
  }

  async function guideAnswer(id: number, l: LangCode) {
    const currentAnswer = answerRef.current;
    if (id !== flow.current || !currentAnswer) return;
    setCurrentStep("answer");
    setNotice(null);
    answerAudio.current ??= liveSpeech(currentAnswer.text, l);
    await say(l, [
      { kind: "live", url: answerAudio.current, text: currentAnswer.text },
      "anotherPrompt",
    ]);
    if (id === flow.current) await captureVoice("command", l, id);
  }

  async function guideCurrent(id: number, l: LangCode) {
    if (stepRef.current === "welcome") await guideWelcome(id);
    else if (stepRef.current === "ask") await guideAsk(id, l);
    else if (stepRef.current === "confirm" || stepRef.current === "thinking") await guideConfirm(id, l);
    else if (stepRef.current === "answer") await guideAnswer(id, l);
    else await say(l, ["goodbye"]);
  }

  async function handleCaptureProblem(kind: NoticeKind, l: LangCode | null, id: number) {
    if (id !== flow.current) return;
    setCapture("idle");
    setNotice(kind);
    if (!l || stepRef.current === "welcome") {
      setCurrentStep("welcome");
      await say("en", [kind, "languagePrompt"]);
      if (id === flow.current) await captureVoice("language", null, id);
      return;
    }
    await say(l, [kind]);
    if (id === flow.current) await guideCurrent(id, l);
  }

  async function captureVoice(purpose: ListenPurpose, l: LangCode | null, id: number) {
    if (id !== flow.current) return;
    getPlayer().stop();
    setNotice(null);
    setCapture("listening");

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      await handleCaptureProblem("netError", l, id);
      return;
    }

    let rec;
    try {
      rec = await recorder.record();
    } catch {
      if (id === flow.current) await handleCaptureProblem("micError", l, id);
      return;
    }
    if (id !== flow.current) return;
    if (rec.verdict !== "ok") {
      await handleCaptureProblem(rec.verdict, l, id);
      return;
    }

    setCapture("transcribing");
    let text = "";
    try {
      const audioBase64 = await blobToBase64(rec.blob);
      const res = await transcribeFn({ data: { audioBase64, mime: rec.mime, lang: l, mode: purpose } });
      if (!res.ok) {
        await handleCaptureProblem("netError", l, id);
        return;
      }
      text = res.data.text;
    } catch {
      if (id === flow.current) await handleCaptureProblem("netError", l, id);
      return;
    }
    if (id !== flow.current) return;
    setCapture("idle");

    if (isEmptyTranscript(text)) {
      await handleCaptureProblem("noise", l, id);
      return;
    }

    if (purpose === "language") {
      const selected = languageForSpeech(text);
      if (selected) {
        await selectLanguage(selected);
        return;
      }
      const command = commandForSpeech(text);
      if (command === "exit") {
        setCurrentLang("en");
        await exit();
      } else if (command === "repeat") {
        await guideWelcome(id);
      } else {
        await handleCaptureProblem("unclear", null, id);
      }
      return;
    }

    if (purpose === "question") {
      if (!l) return;
      const command = commandForSpeech(text);
      if (command === "back" || command === "repeat" || command === "exit") {
        await performCommand(command, id, l);
        return;
      }
      setCurrentQuestion(text);
      questionAudio.current = liveSpeech(text, l);
      await guideConfirm(id, l);
      return;
    }

    if (l) await performCommand(commandForSpeech(text), id, l);
  }

  async function performCommand(command: ReturnType<typeof commandForSpeech>, id: number, l: LangCode) {
    if (id !== flow.current) return;
    const currentStep = stepRef.current === "thinking" ? "confirm" : stepRef.current;
    const navigation = navigationForCommand(currentStep, command);

    if (navigation === "submit") {
      await confirmYes();
      return;
    }
    if (navigation === "goodbye") {
      await exit();
      return;
    }
    if (navigation === "welcome") {
      const next = restartFlow();
      await guideWelcome(next);
      return;
    }
    if (navigation === "ask") {
      const next = restartFlow();
      setCurrentQuestion("");
      setCurrentAnswer(null);
      questionAudio.current = null;
      answerAudio.current = null;
      await guideAsk(next, l);
      return;
    }
    if (navigation === "confirm") {
      const next = restartFlow();
      await guideConfirm(next, l);
      return;
    }
    if (navigation === "answer") {
      const next = restartFlow();
      await guideAnswer(next, l);
      return;
    }
    if (navigation === "stay" && command !== "unknown") {
      const next = restartFlow();
      await guideCurrent(next, l);
      return;
    }

    setNotice("unclear");
    await say(l, ["unclear"]);
    if (id === flow.current) await guideCurrent(id, l);
  }

  async function selectLanguage(l: LangCode) {
    getPlayer().unlock();
    const id = restartFlow();
    setCurrentLang(l);
    setNotice(null);
    setCurrentQuestion("");
    setCurrentAnswer(null);
    questionAudio.current = null;
    answerAudio.current = null;
    void getPlayer().preloadPrompts(l);
    await say(l, ["selected"]);
    if (id === flow.current) await guideAsk(id, l);
  }

  async function confirmYes() {
    const l = langRef.current;
    const currentQuestion = questionRef.current;
    if (!l || !currentQuestion) return;
    getPlayer().unlock();
    const id = restartFlow();
    setCurrentStep("thinking");
    setNotice(null);
    void say(l, ["thinking"]);
    try {
      const res = await askFn({ data: { question: currentQuestion, lang: l } });
      if (id !== flow.current) return;
      if (!res.ok) {
        await handleCaptureProblem("netError", l, id);
        return;
      }
      if (res.data.status === "unclear" || !res.data.answer) {
        await handleCaptureProblem("unclear", l, id);
        return;
      }
      setCurrentAnswer({ text: res.data.answer, urgency: res.data.urgency });
      answerAudio.current = null;
      await guideAnswer(id, l);
    } catch {
      if (id === flow.current) await handleCaptureProblem("netError", l, id);
    }
  }

  function askAnother() {
    const l = langRef.current;
    if (!l) return;
    getPlayer().unlock();
    const id = restartFlow();
    setCurrentQuestion("");
    setCurrentAnswer(null);
    questionAudio.current = null;
    answerAudio.current = null;
    void guideAsk(id, l);
  }

  async function exit() {
    const l = langRef.current ?? "en";
    restartFlow();
    setCurrentStep("goodbye");
    setNotice(null);
    await say(l, ["goodbye"]);
  }

  function backToLanguages() {
    const id = restartFlow();
    void guideWelcome(id);
  }

  function onMicPress() {
    getPlayer().unlock();
    if (capture === "listening") {
      recorder.stop();
      return;
    }
    const id = restartFlow();
    const l = langRef.current;
    if (stepRef.current === "welcome") void captureVoice("language", null, id);
    else if (stepRef.current === "ask" && l) void captureVoice("question", l, id);
    else if ((stepRef.current === "confirm" || stepRef.current === "answer") && l) {
      void captureVoice("command", l, id);
    }
  }

  const t = lang ? LANGUAGES[lang] : null;
  const sub = (english: string) => (lang === "en" ? undefined : english);
  const micState = capture === "listening" ? "listening" : capture === "transcribing" ? "busy" : "idle";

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

      {step === "welcome" && (
        <Welcome
          capture={capture}
          level={recorder.level}
          notice={notice}
          onMic={onMicPress}
          onSelect={(l) => void selectLanguage(l)}
        />
      )}

      {t && step === "ask" && (
        <section className="flex flex-1 flex-col items-center justify-center gap-8 py-6 text-center animate-rise">
          <h1 className="text-3xl font-bold leading-snug" role="status">
            {capture === "listening" ? t.listening : capture === "transcribing" ? t.processing : t.askTitle}
          </h1>
          {capture === "transcribing" ? (
            <div className="flex size-52 items-center justify-center rounded-full bg-secondary">
              <ThinkingDots />
            </div>
          ) : (
            <MicButton
              state={micState}
              level={recorder.level}
              onPress={onMicPress}
              label={capture === "listening" ? t.tapToStop : t.askTitle}
            />
          )}
          <p className="min-h-8 text-xl font-semibold text-muted-foreground">
            {capture === "listening" ? t.tapToStop : t.voiceControl}
          </p>
          {notice && <Notice kind={notice} text={t[notice]} />}
        </section>
      )}

      {t && step === "confirm" && (
        <section className="flex flex-1 flex-col justify-center gap-6 py-6 animate-rise">
          <p className="text-center text-2xl font-bold text-muted-foreground">{t.understood}</p>
          <button
            type="button"
            onClick={() => {
              const id = restartFlow();
              if (lang) void guideConfirm(id, lang);
            }}
            className="flex w-full items-start gap-4 rounded-3xl border-2 border-border bg-card p-6 text-left shadow-soft"
            aria-label={t.playAgain}
          >
            <Volume2 className="mt-1 size-8 shrink-0 text-primary" />
            <span className="text-2xl font-bold leading-relaxed">“{question}”</span>
          </button>
          <h1 className="text-center text-3xl font-extrabold">{t.isCorrect}</h1>
          <div className="flex flex-col gap-4">
            <BigButton tone="yes" icon={<Check strokeWidth={3} />} label={t.yes} sublabel={sub("Yes")} onClick={() => void confirmYes()} />
            <BigButton tone="again" icon={<Mic strokeWidth={2.5} />} label={t.speakAgain} sublabel={sub("Speak Again")} onClick={askAnother} />
          </div>
          <CommandMic t={t} capture={capture} level={recorder.level} onPress={onMicPress} />
          {notice && <Notice kind={notice} text={t[notice]} />}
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
            <p className="mb-3 text-lg font-bold text-muted-foreground">{t.youAsked}: “{question}”</p>
            <p className="text-2xl font-semibold leading-relaxed">{answer.text}</p>
            <button
              type="button"
              onClick={() => {
                const id = restartFlow();
                if (lang) void guideAnswer(id, lang);
              }}
              className="mt-5 flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-secondary text-xl font-bold text-secondary-foreground"
            >
              <Volume2 className="size-7" /> {t.playAgain}
            </button>
          </div>

          <p className="px-2 text-center text-base text-muted-foreground">{t.disclaimer}</p>
          <div className="mt-auto flex flex-col gap-4">
            <BigButton tone="yes" icon={<Mic strokeWidth={2.5} />} label={t.askAnother} sublabel={sub("Ask Another Question")} onClick={askAnother} />
            <BigButton tone="neutral" size="md" icon={<LogOut />} label={t.exit} sublabel={sub("Exit")} onClick={() => void exit()} />
          </div>
          <CommandMic t={t} capture={capture} level={recorder.level} onPress={onMicPress} />
          {notice && <Notice kind={notice} text={t[notice]} />}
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

      {speaking && (
        <button
          type="button"
          onClick={() => getPlayer().stop()}
          className="fixed bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full bg-foreground px-5 py-3 text-lg font-bold text-background shadow-soft"
        >
          <SpeakingWave />
          {(t ?? LANGUAGES.en).speaking}
          <span className="rounded-full bg-background/20 px-3 py-0.5 text-base">{(t ?? LANGUAGES.en).stop}</span>
        </button>
      )}
    </main>
  );
}

function CommandMic({
  t,
  capture,
  level,
  onPress,
}: {
  t: LanguageStrings;
  capture: Capture;
  level: number;
  onPress: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <MicButton
        size="lg"
        state={capture === "listening" ? "listening" : capture === "transcribing" ? "busy" : "idle"}
        level={level}
        onPress={onPress}
        label={capture === "listening" ? t.tapToStop : t.voiceControl}
      />
      <p className="text-lg font-semibold text-muted-foreground" role="status">
        {capture === "listening" ? t.listening : capture === "transcribing" ? t.processing : t.voiceControl}
      </p>
    </div>
  );
}

function Welcome({
  capture,
  level,
  notice,
  onMic,
  onSelect,
}: {
  capture: Capture;
  level: number;
  notice: NoticeKind | null;
  onMic: () => void;
  onSelect: (l: LangCode) => void;
}) {
  const t = LANGUAGES.en;
  return (
    <section className="flex flex-1 flex-col items-center gap-7 pt-8 text-center animate-rise" lang="en">
      <MicButton
        state={capture === "listening" ? "listening" : capture === "transcribing" ? "busy" : "idle"}
        level={level}
        onPress={onMic}
        label={capture === "listening" ? t.tapToStop : t.languagePrompt}
        size="lg"
      />
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold leading-tight">Welcome to Swasthya Voice</h1>
        <p className="text-xl font-semibold text-muted-foreground" role="status">
          {capture === "listening" ? t.listening : capture === "transcribing" ? t.processing : t.languagePrompt}
        </p>
      </div>
      {notice && <Notice kind={notice} text={t[notice]} />}
      <div className="flex w-full flex-col gap-4">
        {LANG_ORDER.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => onSelect(code)}
            className="flex min-h-24 w-full items-center gap-5 rounded-3xl border-2 border-border bg-card px-5 text-left shadow-soft transition-transform active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
          >
            <span lang={code} className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-3xl font-extrabold text-primary-foreground">
              {LANG_GLYPH[code]}
            </span>
            <span className="flex flex-col justify-center">
              <span lang={code} className="text-3xl font-extrabold leading-normal">{LANGUAGES[code].name}</span>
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
