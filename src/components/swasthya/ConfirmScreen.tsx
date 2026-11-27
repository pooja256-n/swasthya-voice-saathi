import { Volume2 } from "lucide-react";
import type { LanguageStrings } from "@/lib/languages";
import { GreenRedButtons, MicButton, NoticeBanner, RepeatButton, ThinkingDots, type NoticeKind } from "./ui";
import type { CaptureState } from "./WelcomeScreen";

interface ConfirmScreenProps {
  t: LanguageStrings;
  isEnglish: boolean;
  eyebrow?: string | undefined;
  headline: string;
  summaryText?: string | undefined;
  explanationText: string;
  showButtons: boolean;
  capture: CaptureState;
  level: number;
  notice: NoticeKind | null;
  onYes: () => void;
  onNo: () => void;
  onRepeat: () => void;
  onMic: () => void;
}

export function ConfirmScreen({
  t,
  isEnglish,
  eyebrow,
  headline,
  summaryText,
  explanationText,
  showButtons,
  capture,
  level,
  notice,
  onYes,
  onNo,
  onRepeat,
  onMic,
}: ConfirmScreenProps) {
  return (
    <section className="flex flex-1 flex-col justify-center gap-6 py-6 animate-rise">
      {eyebrow ? (
        <p className="text-center text-xl font-bold text-muted-foreground">{eyebrow}</p>
      ) : null}

      {summaryText ? (
        <button
          type="button"
          onClick={onRepeat}
          aria-label={t.repeat}
          className="flex w-full items-start gap-4 rounded-3xl border-2 border-border bg-card p-6 text-left shadow-soft"
        >
          <Volume2 className="mt-1 size-8 shrink-0 text-primary" />
          <span className="text-2xl font-bold leading-relaxed">{summaryText}</span>
        </button>
      ) : null}

      <h1 className="text-center text-3xl font-extrabold leading-snug">{headline}</h1>

      {showButtons ? (
        <GreenRedButtons
          yesLabel={t.yes}
          noLabel={t.no}
          yesSublabel={isEnglish ? undefined : "YES"}
          noSublabel={isEnglish ? undefined : "NO"}
          onYes={onYes}
          onNo={onNo}
        />
      ) : (
        <div
          className="rounded-3xl border-2 border-border bg-card p-6 text-center shadow-soft"
          role="status"
        >
          <p className="text-xl font-bold leading-relaxed text-foreground">{explanationText}</p>
        </div>
      )}

      {showButtons && (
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
      )}

      {notice && (
        <NoticeBanner
          kind={notice}
          text={t[notice]}
          retryLabel={notice === "micError" || notice === "netError" ? t.tryAgain : undefined}
          onRetry={notice === "micError" || notice === "netError" ? onRepeat : undefined}
        />
      )}

      <RepeatButton label={t.repeat} onClick={onRepeat} />
    </section>
  );
}