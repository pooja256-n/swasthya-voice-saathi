import { useServerFn } from "@tanstack/react-start";
import { HeartPulse, Languages, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { base64ToObjectUrl, getPlayer, type SpeechItem } from "@/lib/audio-player";
import type { ConversationTurn } from "@/lib/consultation";
import {
  APP_NAME,
  LANGUAGES,
  WELCOME_TOUR_PROMPTS,
  type LangCode,
  type PrimaryLangCode,
  type SpokenPromptKey,
} from "@/lib/languages";
import { isEmptyTranscript } from "@/lib/recording";
import { commandForSpeech, languageForSpeech, navigationForCommand } from "@/lib/voice-commands";
import {
  consultNextStep,
  getHealthGuidance,
  speakText,
  transcribeSpeech,
} from "@/lib/voice.functions";
import { blobToBase64, useVoiceRecorder } from "@/hooks/use-voice-recorder";
import { ConfirmScreen } from "./ConfirmScreen";
import { ConsultationScreen } from "./ConsultationScreen";
import { GuidanceScreen, type GuidanceView } from "./GuidanceScreen";
import { BigButton, SpeakingWave, ThinkingDots, type NoticeKind } from "./ui";
import { WelcomeScreen, type CaptureState } from "./WelcomeScreen";

type Step =
  | "welcome"
  | "confirm_lang"
  | "consult"
  | "confirm_symptoms"
  | "correct_symptoms"
  | "thinking"
  | "guidance"
  | "goodbye";

type ListenPurpose = "language" | "question" | "correction" | "command";

const MAX_AUTO_RETRIES = 2;
const ECHO_GUARD_MS = 180;

export function VoiceApp() {
  const [step, setStep] = useState<Step>("welcome");
  const [lang, setLang] = useState<LangCode | null>(null);
  const [highlightedLang, setHighlightedLang] = useState<PrimaryLangCode | null>(null);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [confirmButtonsVisible, setConfirmButtonsVisible] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState("");
  const [lastUserSpeech, setLastUserSpeech] = useState("");
  const [symptomSummary, setSymptomSummary] = useState("");
  const [guidance, setGuidance] = useState<GuidanceView | null>(null);
  const [notice, setNotice] = useState<NoticeKind | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [capture, setCapture] = useState<CaptureState>("idle");
  const recorder = useVoiceRecorder();

  const flow = useRef(0);
  const stepRef = useRef<Step>("welcome");
  const langRef = useRef<LangCode | null>(null);
  const historyRef = useRef<ConversationTurn[]>([]);
  const promptRef = useRef("");
  const summaryRef = useRef("");
  const guidanceRef = useRef<GuidanceView | null>(null);
  const promptAudio = useRef<Promise<string | null> | null>(null);
  const summaryAudio = useRef<Promise<string | null> | null>(null);
  const guidanceAudio = useRef<Promise<string | null> | null>(null);
  const retryCount = useRef(0);

  const transcribeFn = useServerFn(transcribeSpeech);
  const consultFn = useServerFn(consultNextStep);
  const guidanceFn = useServerFn(getHealthGuidance);
  const speakFn = useServerFn(speakText);

  const setCurrentStep = (next: Step) => {
    stepRef.current = next;
    setStep(next);
  };
  const setCurrentLang = (next: LangCode | null) => {
    langRef.current = next;
    setLang(next);
  };
  const setPromptState = (next: string, audio: Promise<string | null> | null = null) => {
    promptRef.current = next;
    promptAudio.current = audio;
    setCurrentPrompt(next);
  };
  const setSummaryState = (next: string, audio: Promise<string | null> | null = null) => {
    summaryRef.current = next;
    summaryAudio.current = audio;
    setSymptomSummary(next);
  };
  const setGuidanceState = (next: GuidanceView | null, audio: Promise<string | null> | null = null) => {
    guidanceRef.current = next;
    guidanceAudio.current = audio;
    setGuidance(next);
  };

  const restartFlow = () => {
    flow.current += 1;
    retryCount.current = 0;
    recorder.stop();
    getPlayer().stop();
    setCapture("idle");
    setHighlightedLang(null);
    return flow.current;
  };

  useEffect(() => {
    const player = getPlayer();
    const offSpeak = player.onSpeakingChange(setSpeaking);
    const offBlocked = player.onAutoplayBlockedChange(setAutoplayBlocked);
    void player.preloadWelcomeTour();
    const id = flow.current;
    const timer = setTimeout(() => void guideWelcome(id), 300);
    return () => {
      clearTimeout(timer);
      flow.current += 1;
      recorder.stop();
      player.stop();
      offSpeak();
      offBlocked();
    };
    // The welcome tour is intentionally started once, when the app opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const say = useCallback(
    (l: LangCode, items: (SpokenPromptKey | SpeechItem)[]) => {
      // Always stop microphone before speaking so audio and mic never overlap.
      recorder.stop();
      return getPlayer().sequence(
        l,
        items.map((item) =>
          typeof item === "string"
            ? { kind: "prompt" as const, key: item, text: LANGUAGES[l][item] }
            : item,
        ),
      );
    },
    [recorder],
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
    setHighlightedLang(null);
    setConfirmButtonsVisible(false);
    historyRef.current = [];
    setLastUserSpeech("");
    setPromptState("");
    setSummaryState("");
    setGuidanceState(null);
    setNotice(null);

    // 1. Welcome intro (no option highlighted yet)
    const intro = await say("en", [
      { kind: "prompt", key: "welcomeIntro", text: WELCOME_TOUR_PROMPTS.welcomeIntro },
    ]);
    if (id !== flow.current || intro.blocked) return;

    // 2. Highlight each language option in RED one by one while speaking it.
    const tour: { code: PrimaryLangCode; key: "option1" | "option2" | "option3" }[] = [
      { code: "te", key: "option1" },
      { code: "en", key: "option2" },
      { code: "ta", key: "option3" },
    ];
    for (const item of tour) {
      if (id !== flow.current) return;
      setHighlightedLang(item.code);
      const res = await say("en", [
        { kind: "prompt", key: item.key, text: WELCOME_TOUR_PROMPTS[item.key] },
      ]);
      if (id !== flow.current || res.blocked) {
        setHighlightedLang(null);
        return;
      }
    }

    // 3. Remove red highlight, ask which language, and ONLY THEN start listening.
    setHighlightedLang(null);
    const ask = await say("en", [
      { kind: "prompt", key: "whichLanguage", text: WELCOME_TOUR_PROMPTS.whichLanguage },
    ]);
    if (id !== flow.current || ask.blocked) return;
    await captureVoice("language", null, id);
  }

  async function guideConfirmLanguage(id: number, l: PrimaryLangCode) {
    if (id !== flow.current) return;
    setCurrentStep("confirm_lang");
    setCurrentLang(l);
    setHighlightedLang(null);
    setConfirmButtonsVisible(false);
    setNotice(null);
    void getPlayer().preloadPrompts(l);

    // Explain GREEN = YES and RED = NO before showing the two large buttons.
    await say(l, ["selectedAsk", "greenRedExplain"]);
    if (id !== flow.current) return;
    setConfirmButtonsVisible(true);
    await captureVoice("command", l, id);
  }

  async function startConsultation(id: number, l: LangCode, speakConfirmed: boolean) {
    if (id !== flow.current) return;
    historyRef.current = [{ role: "assistant", text: LANGUAGES[l].howCanIHelp }];
    setLastUserSpeech("");
    setSummaryState("");
    setGuidanceState(null);
    setPromptState(LANGUAGES[l].howCanIHelp);
    setCurrentStep("consult");
    setNotice(null);

    const prompts: SpokenPromptKey[] = speakConfirmed
      ? ["selectedConfirmed", "howCanIHelp"]
      : ["howCanIHelp"];
    await say(l, prompts);
    if (id === flow.current) await captureVoice("question", l, id);
  }

  async function guideFollowupQuestion(id: number, l: LangCode, text: string) {
    if (id !== flow.current) return;
    setCurrentStep("consult");
    setNotice(null);
    const audio = promptRef.current === text && promptAudio.current
      ? promptAudio.current
      : liveSpeech(text, l);
    setPromptState(text, audio);
    await say(l, [{ kind: "live", url: audio, text }]);
    if (id === flow.current) await captureVoice("question", l, id);
  }

  async function guideConfirmSymptoms(id: number, l: LangCode) {
    const summary = summaryRef.current;
    if (id !== flow.current || !summary) return;
    setCurrentStep("confirm_symptoms");
    setConfirmButtonsVisible(false);
    setNotice(null);
    summaryAudio.current ??= liveSpeech(summary, l);

    // Repeat symptoms aloud and explain Green YES / Red NO before showing buttons.
    await say(l, [
      "symptomSummaryIntro",
      { kind: "live", url: summaryAudio.current, text: summary },
      "symptomConfirmAsk",
      "symptomGreenRedExplain",
    ]);
    if (id !== flow.current) return;
    setConfirmButtonsVisible(true);
    if (id === flow.current) await captureVoice("command", l, id);
  }

  async function guideCorrectionPrompt(id: number, l: LangCode) {
    if (id !== flow.current) return;
    setCurrentStep("correct_symptoms");
    setPromptState(LANGUAGES[l].correctPrompt);
    setNotice(null);
    await say(l, ["correctPrompt"]);
    if (id === flow.current) await captureVoice("correction", l, id);
  }

  async function guideGuidance(id: number, l: LangCode) {
    const current = guidanceRef.current;
    if (id !== flow.current || !current) return;
    setCurrentStep("guidance");
    setNotice(null);
    const spokenBody = current.whenToSeeDoctor
      ? `${current.text} ${current.whenToSeeDoctor}`
      : current.text;
    guidanceAudio.current ??= liveSpeech(spokenBody, l);

    const items: (SpokenPromptKey | SpeechItem)[] = [
      { kind: "live", url: guidanceAudio.current, text: spokenBody },
    ];
    if (current.urgency !== "emergency") items.push("anotherPrompt");
    await say(l, items);
    if (id === flow.current) await captureVoice("command", l, id);
  }

  async function repeatCurrentStep(id: number, l: LangCode | null) {
    if (id !== flow.current) return;
    const s = stepRef.current;
    if (s === "welcome" || !l) {
      await guideWelcome(id);
    } else if (s === "confirm_lang") {
      await guideConfirmLanguage(id, l as PrimaryLangCode);
    } else if (s === "consult") {
      const p = promptRef.current || LANGUAGES[l].howCanIHelp;
      if (p === LANGUAGES[l].howCanIHelp) {
        await say(l, ["howCanIHelp"]);
        if (id === flow.current) await captureVoice("question", l, id);
      } else {
        await guideFollowupQuestion(id, l, p);
      }
    } else if (s === "confirm_symptoms") {
      await guideConfirmSymptoms(id, l);
    } else if (s === "correct_symptoms") {
      await guideCorrectionPrompt(id, l);
    } else if (s === "guidance") {
      await guideGuidance(id, l);
    } else if (s === "goodbye") {
      await say(l, ["goodbye"]);
    }
  }

  async function handleCaptureProblem(kind: NoticeKind, l: LangCode | null, id: number) {
    if (id !== flow.current) return;
    setCapture("idle");
    setNotice(kind);
    const speakLang = l ?? "en";

    // Never loop automatically on mic permission or internet failures; explain clearly and offer Try Again.
    if (kind === "micError" || kind === "netError") {
      await say(speakLang, [kind]);
      return;
    }

    // Politely repeat and listen again, capped so the mic never loops endlessly on an unattended phone.
    retryCount.current += 1;
    const shouldAutoRetry = retryCount.current <= MAX_AUTO_RETRIES;

    if (!l || stepRef.current === "welcome") {
      await say("en", [
        kind,
        { kind: "prompt", key: "whichLanguage", text: WELCOME_TOUR_PROMPTS.whichLanguage },
      ]);
      if (id === flow.current && shouldAutoRetry) await captureVoice("language", null, id);
      return;
    }

    await say(l, [kind]);
    if (id !== flow.current) return;
    if (shouldAutoRetry) {
      await repeatCurrentStep(id, l);
    }
  }

  async function captureVoice(purpose: ListenPurpose, l: LangCode | null, id: number) {
    if (id !== flow.current) return;
    getPlayer().stop();
    // Short acoustic gap so tail of speaker output never leaks into microphone capture.
    await new Promise((r) => setTimeout(r, ECHO_GUARD_MS));
    if (id !== flow.current) return;

    setNotice(null);
    setCapture("listening");

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      await handleCaptureProblem("netError", l, id);
      return;
    }

    const shortAnswer = purpose === "language" || purpose === "command";
    let rec;
    try {
      rec = await recorder.record({ shortAnswer });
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
      const transcribeMode = purpose === "correction" ? "question" : purpose;
      const res = await transcribeFn({
        data: { audioBase64, mime: rec.mime, lang: l, mode: transcribeMode },
      });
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

    // Valid speech received: reset consecutive silence/unclear retry count.
    retryCount.current = 0;

    if (purpose === "language") {
      const selected = languageForSpeech(text);
      if (selected) {
        await guideConfirmLanguage(id, selected);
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

    if (purpose === "question" || purpose === "correction") {
      if (!l) return;
      const command = commandForSpeech(text);
      if (command === "repeat") {
        await repeatCurrentStep(id, l);
        return;
      }
      if (command === "exit") {
        await exit();
        return;
      }
      if (command === "back" && historyRef.current.length <= 1) {
        const next = restartFlow();
        await guideWelcome(next);
        return;
      }
      await handleHealthSpeech(text, l, purpose === "correction", id);
      return;
    }

    if (l) await performCommand(commandForSpeech(text), id, l);
  }

  async function handleHealthSpeech(
    userText: string,
    l: LangCode,
    isCorrection: boolean,
    id: number,
  ) {
    if (id !== flow.current) return;
    setLastUserSpeech(userText);
    const nextHistory: ConversationTurn[] = [...historyRef.current, { role: "user", text: userText }];
    historyRef.current = nextHistory;

    setCurrentStep("thinking");
    setNotice(null);
    void say(l, ["thinking"]);

    try {
      const res = await consultFn({ data: { history: nextHistory, lang: l, isCorrection } });
      if (id !== flow.current) return;
      if (!res.ok) {
        await handleCaptureProblem("netError", l, id);
        return;
      }
      const stepResult = res.data;

      if (stepResult.action === "emergency") {
        setGuidanceState({
          text: stepResult.message,
          whenToSeeDoctor: "",
          urgency: "emergency",
        });
        await guideGuidance(id, l);
        return;
      }

      if (stepResult.action === "unclear") {
        historyRef.current = nextHistory.slice(0, -1);
        setCurrentStep(isCorrection ? "correct_symptoms" : "consult");
        await handleCaptureProblem("unclear", l, id);
        return;
      }

      if (stepResult.action === "not_health") {
        historyRef.current = nextHistory.slice(0, -1);
        await guideFollowupQuestion(id, l, stepResult.message);
        return;
      }

      if (stepResult.action === "uncertain") {
        setGuidanceState({
          text: stepResult.message,
          whenToSeeDoctor: "",
          urgency: stepResult.urgency,
        });
        await guideGuidance(id, l);
        return;
      }

      if (stepResult.action === "confirm_symptoms") {
        const summary = stepResult.symptomSummary || stepResult.message;
        historyRef.current = [...nextHistory, { role: "assistant", text: summary }];
        setSummaryState(summary, liveSpeech(summary, l));
        await guideConfirmSymptoms(id, l);
        return;
      }

      // Default: ask_followup (one relevant follow-up question at a time)
      historyRef.current = [...nextHistory, { role: "assistant", text: stepResult.message }];
      await guideFollowupQuestion(id, l, stepResult.message);
    } catch {
      if (id === flow.current) await handleCaptureProblem("netError", l, id);
    }
  }

  async function performCommand(
    command: ReturnType<typeof commandForSpeech>,
    id: number,
    l: LangCode,
  ) {
    if (id !== flow.current) return;
    const s = stepRef.current;

    if (command === "repeat") {
      const next = restartFlow();
      await repeatCurrentStep(next, l);
      return;
    }
    if (command === "exit") {
      await exit();
      return;
    }

    if (s === "confirm_lang") {
      if (command === "yes") {
        await acceptLanguage();
        return;
      }
      if (command === "no" || command === "back") {
        await rejectLanguage();
        return;
      }
    } else if (s === "confirm_symptoms") {
      if (command === "yes") {
        await acceptSymptoms();
        return;
      }
      if (command === "no" || command === "back") {
        await rejectSymptoms();
        return;
      }
    } else if (s === "guidance") {
      const nav = navigationForCommand("answer", command);
      if (nav === "ask") {
        askAnother();
        return;
      }
      if (nav === "goodbye") {
        await exit();
        return;
      }
      if (nav === "confirm") {
        const next = restartFlow();
        if (summaryRef.current) await guideConfirmSymptoms(next, l);
        else await startConsultation(next, l, false);
        return;
      }
    }

    await handleCaptureProblem("unclear", l, id);
  }

  function pickLanguageCard(l: PrimaryLangCode) {
    getPlayer().unlock();
    const id = restartFlow();
    void guideConfirmLanguage(id, l);
  }

  async function acceptLanguage() {
    const l = langRef.current;
    if (!l) return;
    getPlayer().unlock();
    const id = restartFlow();
    await startConsultation(id, l, true);
  }

  async function rejectLanguage() {
    const l = langRef.current ?? "en";
    getPlayer().unlock();
    const id = restartFlow();
    await say(l, ["tryAgainLang"]);
    if (id === flow.current) await guideWelcome(id);
  }

  async function acceptSymptoms() {
    const l = langRef.current;
    const summary = summaryRef.current;
    if (!l || !summary) return;
    getPlayer().unlock();
    const id = restartFlow();
    setCurrentStep("thinking");
    setNotice(null);
    void say(l, ["thinking"]);
    try {
      const res = await guidanceFn({
        data: { history: historyRef.current, symptomSummary: summary, lang: l },
      });
      if (id !== flow.current) return;
      if (!res.ok) {
        await handleCaptureProblem("netError", l, id);
        return;
      }
      setGuidanceState({
        text: res.data.guidance,
        whenToSeeDoctor: res.data.whenToSeeDoctor,
        urgency: res.data.urgency,
        symptomSummary: summary,
      });
      await guideGuidance(id, l);
    } catch {
      if (id === flow.current) await handleCaptureProblem("netError", l, id);
    }
  }

  async function rejectSymptoms() {
    const l = langRef.current;
    if (!l) return;
    getPlayer().unlock();
    const id = restartFlow();
    await guideCorrectionPrompt(id, l);
  }

  function askAnother() {
    const l = langRef.current;
    if (!l) return;
    getPlayer().unlock();
    const id = restartFlow();
    void startConsultation(id, l, false);
  }

  async function exit() {
    const l = langRef.current ?? "en";
    restartFlow();
    setCurrentStep("goodbye");
    setNotice(null);
    await say(l, ["goodbye"]);
  }

  function backToLanguages() {
    getPlayer().unlock();
    const id = restartFlow();
    void guideWelcome(id);
  }

  function onRepeatClick() {
    getPlayer().unlock();
    const id = restartFlow();
    void repeatCurrentStep(id, langRef.current);
  }

  function onMicPress() {
    getPlayer().unlock();
    // Never ask the user to stop manually; tapping mic only starts listening when idle.
    if (capture !== "idle") return;
    const id = restartFlow();
    const l = langRef.current;
    if (stepRef.current === "welcome") {
      void captureVoice("language", null, id);
    } else if (stepRef.current === "consult" && l) {
      void captureVoice("question", l, id);
    } else if (stepRef.current === "correct_symptoms" && l) {
      void captureVoice("correction", l, id);
    } else if (
      (stepRef.current === "confirm_lang" ||
        stepRef.current === "confirm_symptoms" ||
        stepRef.current === "guidance") &&
      l
    ) {
      setConfirmButtonsVisible(true);
      void captureVoice("command", l, id);
    }
  }

  function onStopSpeaking() {
    getPlayer().stop();
    if (stepRef.current === "confirm_lang" || stepRef.current === "confirm_symptoms") {
      setConfirmButtonsVisible(true);
    }
  }

  const t = lang ? LANGUAGES[lang] : null;
  const isEnglish = lang === "en";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-28 pt-5" lang={lang ?? "en"}>
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2" lang="en">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <HeartPulse className="size-6" />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">{APP_NAME}</span>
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
        <WelcomeScreen
          capture={capture}
          level={recorder.level}
          notice={notice}
          highlightedLang={highlightedLang}
          autoplayBlocked={autoplayBlocked}
          onStartVoice={backToLanguages}
          onMic={onMicPress}
          onRepeat={onRepeatClick}
          onSelect={pickLanguageCard}
        />
      )}

      {t && step === "confirm_lang" && (
        <ConfirmScreen
          t={t}
          isEnglish={isEnglish}
          eyebrow={t.name}
          headline={t.selectedAsk}
          explanationText={t.greenRedExplain}
          showButtons={confirmButtonsVisible}
          capture={capture}
          level={recorder.level}
          notice={notice}
          onYes={() => void acceptLanguage()}
          onNo={() => void rejectLanguage()}
          onRepeat={onRepeatClick}
          onMic={onMicPress}
        />
      )}

      {t && (step === "consult" || step === "correct_symptoms") && (
        <ConsultationScreen
          t={t}
          promptText={currentPrompt || t.howCanIHelp}
          lastUserSpeech={lastUserSpeech || undefined}
          capture={capture}
          level={recorder.level}
          notice={notice}
          onMic={onMicPress}
          onRepeat={onRepeatClick}
        />
      )}

      {t && step === "confirm_symptoms" && (
        <ConfirmScreen
          t={t}
          isEnglish={isEnglish}
          eyebrow={t.yourSymptoms}
          summaryText={symptomSummary}
          headline={t.symptomConfirmAsk}
          explanationText={t.symptomGreenRedExplain}
          showButtons={confirmButtonsVisible}
          capture={capture}
          level={recorder.level}
          notice={notice}
          onYes={() => void acceptSymptoms()}
          onNo={() => void rejectSymptoms()}
          onRepeat={onRepeatClick}
          onMic={onMicPress}
        />
      )}

      {t && step === "thinking" && (
        <section className="flex flex-1 flex-col items-center justify-center gap-8 py-6 text-center animate-rise">
          <div className="flex size-52 items-center justify-center rounded-full bg-secondary">
            <ThinkingDots />
          </div>
          <h1 className="text-3xl font-bold leading-snug">{t.thinking}</h1>
          {lastUserSpeech ? (
            <p className="text-xl text-muted-foreground">“{lastUserSpeech}”</p>
          ) : null}
        </section>
      )}

      {t && guidance && step === "guidance" && (
        <GuidanceScreen
          t={t}
          isEnglish={isEnglish}
          guidance={guidance}
          capture={capture}
          level={recorder.level}
          notice={notice}
          onRepeat={onRepeatClick}
          onAskAnother={askAnother}
          onExit={() => void exit()}
          onMic={onMicPress}
        />
      )}

      {t && step === "goodbye" && (
        <section className="flex flex-1 flex-col items-center justify-center gap-8 py-6 text-center animate-rise">
          <span className="flex size-40 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-mic">
            <HeartPulse className="size-20" />
          </span>
          <h1 className="text-3xl font-extrabold leading-snug">{t.goodbye}</h1>
          <BigButton
            tone="neutral"
            icon={<RotateCcw />}
            label={t.startAgain}
            sublabel={isEnglish ? undefined : "Start again"}
            onClick={backToLanguages}
          />
        </section>
      )}

      {speaking && (
        <button
          type="button"
          onClick={onStopSpeaking}
          className="fixed bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full bg-foreground px-5 py-3 text-lg font-bold text-background shadow-soft"
        >
          <SpeakingWave />
          {(t ?? LANGUAGES.en).speaking}
          <span className="rounded-full bg-background/20 px-3 py-0.5 text-base">
            {(t ?? LANGUAGES.en).stop}
          </span>
        </button>
      )}
    </main>
  );
}
