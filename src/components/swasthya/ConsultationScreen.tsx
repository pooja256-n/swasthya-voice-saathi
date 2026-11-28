import { Brain, HeartPulse, Thermometer, Volume2, Wind } from "lucide-react";
import type { LanguageStrings } from "@/lib/languages";
import { SYMPTOM_KEYS, type SymptomKey } from "@/lib/free-consultation";
import { BigButton, GreenRedButtons, MicButton, NoticeBanner, RepeatButton, ThinkingDots, type NoticeKind } from "./ui";
import type { CaptureState } from "./WelcomeScreen";

interface ConsultationScreenProps {
  t: LanguageStrings;
  promptText: string;
  lastUserSpeech?: string | undefined;
  capture: CaptureState;
  level: number;
  notice: NoticeKind | null;
  onMic: () => void;
  onRepeat: () => void;
  onTapAnswer: (answer: SymptomKey | "yes" | "no") => void;
}

export function ConsultationScreen({
  t,
  promptText,
  lastUserSpeech,
  capture,
  level,
  notice,
  onMic,
  onRepeat,
  onTapAnswer,
}: ConsultationScreenProps) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-6 py-6 text-center animate-rise">
      {lastUserSpeech ? (
        <div className="w-full rounded-2xl bg-secondary px-5 py-3 text-left">
          <p className="text-base font-bold text-muted-foreground">{t.youAsked}</p>
          <p className="text-xl font-semibold text-foreground">“{lastUserSpeech}”</p>
        </div>
      ) : null}

      <button
        type="button"
        onClick={onRepeat}
        className="flex w-full items-start gap-4 rounded-3xl border-2 border-border bg-card p-6 text-left shadow-soft"
        aria-label={t.repeat}
      >
        <Volume2 className="mt-1 size-8 shrink-0 text-primary" />
        <h1 className="text-2xl font-extrabold leading-snug text-foreground">{promptText}</h1>
      </button>

      {capture === "transcribing" ? (
        <div className="flex size-48 items-center justify-center rounded-full bg-secondary">
          <ThinkingDots />
        </div>
      ) : (
        <MicButton
          state={capture === "listening" ? "listening" : "idle"}
          level={level}
          onPress={onMic}
          label={capture === "listening" ? t.listening : promptText}
        />
      )}

      <p className="min-h-8 text-xl font-semibold text-muted-foreground" role="status">
        {capture === "listening"
          ? t.listening
          : capture === "transcribing"
            ? t.processing
            : t.listeningAutoHint}
      </p>

      {notice && (
        <NoticeBanner
          kind={notice}
          text={notice === "micError" ? t.micError : t.voiceUnavailable}
          retryLabel={notice === "micError" || notice === "netError" ? t.tryAgain : undefined}
          onRetry={notice === "micError" || notice === "netError" ? onRepeat : undefined}
        />
      )}

      <div className="grid w-full grid-cols-2 gap-3" data-testid="symptom-buttons">
        {SYMPTOM_KEYS.map((key) => {
          const Icon = { fever: Thermometer, cough: Wind, headache: Brain, stomachPain: HeartPulse }[key];
          return <BigButton key={key} icon={<Icon />} label={t[key]} size="lg"
            className="min-h-28 flex-col justify-center gap-2 px-3 text-center text-xl"
            onClick={() => onTapAnswer(key)} />;
        })}
      </div>
      <GreenRedButtons yesLabel={t.yes} noLabel={t.no}
        onYes={() => onTapAnswer("yes")} onNo={() => onTapAnswer("no")} />

      <RepeatButton label={t.repeat} onClick={onRepeat} />
    </section>
  );
}