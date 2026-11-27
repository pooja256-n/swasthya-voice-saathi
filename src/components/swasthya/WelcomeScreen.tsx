import { Volume2 } from "lucide-react";
import { APP_NAME, LANGUAGES, LANG_ORDER, type PrimaryLangCode } from "@/lib/languages";
import { cn } from "@/lib/utils";
import { BigButton, MicButton, NoticeBanner, RepeatButton, ThinkingDots, type NoticeKind } from "./ui";

export type CaptureState = "idle" | "listening" | "transcribing";

interface WelcomeScreenProps {
  capture: CaptureState;
  level: number;
  notice: NoticeKind | null;
  highlightedLang: PrimaryLangCode | null;
  autoplayBlocked: boolean;
  onStartVoice: () => void;
  onMic: () => void;
  onRepeat: () => void;
  onSelect: (l: PrimaryLangCode) => void;
}

export function WelcomeScreen({
  capture,
  level,
  notice,
  highlightedLang,
  autoplayBlocked,
  onStartVoice,
  onMic,
  onRepeat,
  onSelect,
}: WelcomeScreenProps) {
  const t = LANGUAGES.en;
  const statusText =
    capture === "listening"
      ? t.listening
      : capture === "transcribing"
        ? t.processing
        : highlightedLang
          ? `Option ${LANG_ORDER.indexOf(highlightedLang) + 1}: ${LANGUAGES[highlightedLang].englishName}`
          : t.languagePrompt;

  return (
    <section className="flex flex-1 flex-col items-center gap-6 pt-5 text-center animate-rise" lang="en">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold leading-tight">Welcome to {APP_NAME}</h1>
        <p className="text-xl font-semibold text-muted-foreground" role="status">
          {statusText}
        </p>
      </div>

      {autoplayBlocked ? (
        <BigButton
          tone="confirmYes"
          size="lg"
          icon={<Volume2 className="size-8" />}
          label={t.tapToStartVoice}
          onClick={onStartVoice}
        />
      ) : capture === "transcribing" ? (
        <div className="flex size-36 items-center justify-center rounded-full bg-secondary">
          <ThinkingDots />
        </div>
      ) : (
        <MicButton
          state={capture === "listening" ? "listening" : "idle"}
          level={level}
          onPress={onMic}
          label={capture === "listening" ? t.listening : t.languagePrompt}
          size="lg"
        />
      )}

      {notice && (
        <NoticeBanner
          kind={notice}
          text={t[notice]}
          retryLabel={notice === "micError" || notice === "netError" ? t.tryAgain : undefined}
          onRetry={notice === "micError" || notice === "netError" ? onRepeat : undefined}
        />
      )}

      <div className="flex w-full flex-col gap-4" role="list" aria-label="Language options">
        {LANG_ORDER.map((code, idx) => {
          const optionNum = idx + 1;
          const active = highlightedLang === code;
          return (
            <button
              key={code}
              type="button"
              data-lang-option={code}
              data-highlighted={active ? "true" : "false"}
              aria-current={active ? "step" : undefined}
              onClick={() => onSelect(code)}
              className={cn(
                "flex min-h-24 w-full items-center gap-5 rounded-3xl px-5 text-left shadow-soft transition-all duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring",
                active
                  ? "scale-[1.03] border-4 border-option-highlight bg-option-highlight text-confirm-no-foreground"
                  : "border-2 border-border bg-card text-card-foreground",
              )}
            >
              <span
                className={cn(
                  "flex size-16 shrink-0 items-center justify-center rounded-2xl text-3xl font-extrabold",
                  active
                    ? "bg-confirm-no-foreground text-option-highlight"
                    : "bg-primary text-primary-foreground",
                )}
              >
                {optionNum}
              </span>
              <span className="flex flex-col justify-center">
                <span lang={code} className="text-3xl font-extrabold leading-normal">
                  {LANGUAGES[code].name}
                </span>
                {LANGUAGES[code].englishName !== LANGUAGES[code].name && (
                  <span
                    className={cn(
                      "text-lg font-semibold",
                      active ? "text-confirm-no-foreground/90" : "text-muted-foreground",
                    )}
                  >
                    Option {optionNum} · {LANGUAGES[code].englishName}
                  </span>
                )}
                {LANGUAGES[code].englishName === LANGUAGES[code].name && (
                  <span
                    className={cn(
                      "text-lg font-semibold",
                      active ? "text-confirm-no-foreground/90" : "text-muted-foreground",
                    )}
                  >
                    Option {optionNum}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <RepeatButton label={t.repeat} onClick={onRepeat} />
    </section>
  );
}