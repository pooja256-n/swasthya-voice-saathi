import { LogOut, Mic, Phone, Siren, Stethoscope } from "lucide-react";
import { showsEmergencyCall, type Urgency } from "@/lib/health-answer";
import { EMERGENCY_NUMBERS, type LanguageStrings } from "@/lib/languages";
import { BigButton, MicButton, NoticeBanner, RepeatButton, ThinkingDots, type NoticeKind } from "./ui";
import type { CaptureState } from "./WelcomeScreen";

export interface GuidanceView {
  text: string;
  whenToSeeDoctor: string;
  urgency: Urgency;
  symptomSummary?: string | undefined;
}

interface GuidanceScreenProps {
  t: LanguageStrings;
  isEnglish: boolean;
  guidance: GuidanceView;
  capture: CaptureState;
  level: number;
  notice: NoticeKind | null;
  onRepeat: () => void;
  onAskAnother: () => void;
  onExit: () => void;
  onMic: () => void;
}

export function GuidanceScreen({
  t,
  isEnglish,
  guidance,
  capture,
  level,
  notice,
  onRepeat,
  onAskAnother,
  onExit,
  onMic,
}: GuidanceScreenProps) {
  const sub = (en: string) => (isEnglish ? undefined : en);

  return (
    <section className="flex flex-1 flex-col gap-5 py-6 animate-rise">
      {showsEmergencyCall(guidance) && (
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

      {guidance.urgency === "see_doctor" && (
        <div className="flex items-center gap-3 rounded-3xl bg-notice p-5 text-notice-foreground" role="status">
          <Stethoscope className="size-9 shrink-0" />
          <span className="text-2xl font-extrabold">{t.seeDoctor}</span>
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-3xl border-2 border-border bg-card p-6 shadow-soft">
        {guidance.symptomSummary ? (
          <p className="text-base font-bold text-muted-foreground">
            {t.yourSymptoms}: {guidance.symptomSummary}
          </p>
        ) : null}

        <p className="text-2xl font-semibold leading-relaxed text-foreground">{guidance.text}</p>

        {guidance.whenToSeeDoctor ? (
          <div className="rounded-2xl bg-secondary p-4">
            <p className="text-base font-extrabold text-secondary-foreground">{t.whenToSeeDoctor}</p>
            <p className="mt-1 text-xl font-semibold leading-relaxed text-foreground">
              {guidance.whenToSeeDoctor}
            </p>
          </div>
        ) : null}

        <RepeatButton label={t.playAgain} onClick={onRepeat} />
      </div>

      <p className="px-2 text-center text-base text-muted-foreground">{t.disclaimer}</p>

      <div className="flex flex-col gap-4">
        <BigButton
          tone="confirmYes"
          icon={<Mic strokeWidth={2.5} />}
          label={t.askAnother}
          sublabel={sub("Ask Another Question")}
          onClick={onAskAnother}
        />
        <BigButton
          tone="neutral"
          size="md"
          icon={<LogOut />}
          label={t.exit}
          sublabel={sub("Exit")}
          onClick={onExit}
        />
      </div>

      <div className="flex flex-col items-center gap-3 text-center">
        {capture === "transcribing" ? (
          <div className="flex size-32 items-center justify-center rounded-full bg-secondary">
            <ThinkingDots />
          </div>
        ) : (
          <MicButton
            size="lg"
            state={capture === "listening" ? "listening" : "idle"}
            level={level}
            onPress={onMic}
            label={capture === "listening" ? t.listening : t.voiceControl}
          />
        )}
        <p className="text-lg font-semibold text-muted-foreground" role="status">
          {capture === "listening"
            ? t.listening
            : capture === "transcribing"
              ? t.processing
              : t.listeningAutoHint}
        </p>
      </div>

      {notice && <NoticeBanner kind={notice} text={t[notice]} />}
    </section>
  );
}