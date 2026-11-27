import { cva, type VariantProps } from "class-variance-authority";
import { Check, Ear, Mic, MicOff, RotateCcw, Volume2, VolumeX, WifiOff, X } from "lucide-react";
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type NoticeKind = "noise" | "unclear" | "noSpeech" | "micError" | "netError";

const NOTICE_ICON: Record<NoticeKind, typeof Ear> = {
  noise: VolumeX,
  unclear: Ear,
  noSpeech: Ear,
  micError: MicOff,
  netError: WifiOff,
};

const bigButton = cva(
  "flex w-full items-center gap-4 rounded-3xl px-6 text-left font-display font-bold transition-transform active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring disabled:opacity-50",
  {
    variants: {
      tone: {
        yes: "bg-success text-success-foreground shadow-soft",
        confirmYes: "bg-confirm-yes text-confirm-yes-foreground shadow-soft",
        confirmNo: "bg-confirm-no text-confirm-no-foreground shadow-soft",
        again: "bg-accent text-accent-foreground shadow-soft",
        neutral: "bg-card text-card-foreground border-2 border-border shadow-soft",
        quiet: "bg-secondary text-secondary-foreground",
        urgent: "bg-urgent text-urgent-foreground shadow-soft",
      },
      size: {
        xl: "min-h-28 text-3xl",
        lg: "min-h-24 text-2xl",
        md: "min-h-16 text-xl",
      },
    },
    defaultVariants: { tone: "neutral", size: "lg" },
  },
);

interface BigButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof bigButton> {
  icon: ReactNode;
  label: string;
  sublabel?: string | undefined;
}

export function BigButton({ icon, label, sublabel, tone, size, className, ...rest }: BigButtonProps) {
  return (
    <button type="button" className={cn(bigButton({ tone, size }), className)} {...rest}>
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-background/25 [&_svg]:size-7">
        {icon}
      </span>
      <span className="flex flex-col leading-normal">
        <span>{label}</span>
        {sublabel ? <span className="text-sm font-semibold opacity-75" lang="en">{sublabel}</span> : null}
      </span>
    </button>
  );
}

interface MicButtonProps {
  state: "idle" | "listening" | "busy";
  level?: number;
  onPress: () => void;
  label: string;
  size?: "xl" | "lg";
}

export function MicButton({ state, level = 0, onPress, label, size = "xl" }: MicButtonProps) {
  const dim = size === "xl" ? "size-52" : "size-40";
  const style = { "--lvl": String(1 + level * 0.35) } as CSSProperties;
  return (
    <div className={cn("relative flex items-center justify-center", dim)}>
      {state !== "busy" && (
        <>
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 rounded-full animate-mic-ring",
              state === "listening" ? "bg-urgent/30" : "bg-primary/25",
            )}
          />
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 rounded-full animate-mic-ring [animation-delay:1.2s]",
              state === "listening" ? "bg-urgent/25" : "bg-primary/20",
            )}
          />
        </>
      )}
      {state === "listening" && (
        <span
          aria-hidden
          style={style}
          className="absolute inset-0 rounded-full bg-urgent/20 transition-transform duration-100 [transform:scale(var(--lvl))]"
        />
      )}
      <button
        type="button"
        onClick={onPress}
        aria-label={label}
        disabled={state !== "idle"}
        className={cn(
          "relative flex size-full items-center justify-center rounded-full text-primary-foreground shadow-mic transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-8 focus-visible:ring-ring/50 disabled:opacity-60",
          state === "listening" ? "bg-mic-live disabled:opacity-100" : "bg-mic",
        )}
      >
        <Mic className={size === "xl" ? "size-24" : "size-20"} strokeWidth={2} />
      </button>
    </div>
  );
}

interface GreenRedButtonsProps {
  yesLabel: string;
  noLabel: string;
  yesSublabel?: string | undefined;
  noSublabel?: string | undefined;
  onYes: () => void;
  onNo: () => void;
}

export function GreenRedButtons({
  yesLabel,
  noLabel,
  yesSublabel,
  noSublabel,
  onYes,
  onNo,
}: GreenRedButtonsProps) {
  return (
    <div className="grid w-full grid-cols-2 gap-4 animate-rise" data-testid="green-red-buttons">
      <button
        type="button"
        data-testid="confirm-green-yes"
        onClick={onYes}
        className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-3xl bg-confirm-yes p-5 text-center font-display text-confirm-yes-foreground shadow-soft transition-transform active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
      >
        <span className="flex size-16 items-center justify-center rounded-full bg-confirm-yes-foreground/20">
          <Check className="size-11" strokeWidth={3.5} />
        </span>
        <span className="text-3xl font-extrabold leading-tight">{yesLabel}</span>
        {yesSublabel ? (
          <span className="text-base font-bold opacity-90" lang="en">
            {yesSublabel}
          </span>
        ) : null}
      </button>

      <button
        type="button"
        data-testid="confirm-red-no"
        onClick={onNo}
        className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-3xl bg-confirm-no p-5 text-center font-display text-confirm-no-foreground shadow-soft transition-transform active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
      >
        <span className="flex size-16 items-center justify-center rounded-full bg-confirm-no-foreground/20">
          <X className="size-11" strokeWidth={3.5} />
        </span>
        <span className="text-3xl font-extrabold leading-tight">{noLabel}</span>
        {noSublabel ? (
          <span className="text-base font-bold opacity-90" lang="en">
            {noSublabel}
          </span>
        ) : null}
      </button>
    </div>
  );
}

export function RepeatButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-secondary px-5 text-xl font-bold text-secondary-foreground transition-transform active:scale-[0.98]"
    >
      <Volume2 className="size-6 shrink-0" />
      <span>{label}</span>
    </button>
  );
}

export function NoticeBanner({
  kind,
  text,
  retryLabel,
  onRetry,
}: {
  kind: NoticeKind;
  text: string;
  retryLabel?: string | undefined;
  onRetry?: (() => void) | undefined;
}) {
  const Icon = NOTICE_ICON[kind];
  const strong = kind === "netError" || kind === "micError";
  return (
    <div
      role="alert"
      className={cn(
        "flex w-full flex-col gap-3 rounded-3xl p-5 text-left",
        strong ? "bg-urgent-soft text-urgent" : "bg-notice text-notice-foreground",
      )}
    >
      <div className="flex items-start gap-4">
        <Icon className="mt-1 size-8 shrink-0" />
        <p className="text-xl font-bold leading-snug">{text}</p>
      </div>
      {onRetry && retryLabel ? (
        <button
          type="button"
          onClick={onRetry}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-card px-4 text-lg font-extrabold text-foreground shadow-soft"
        >
          <RotateCcw className="size-5" />
          <span>{retryLabel}</span>
        </button>
      ) : null}
    </div>
  );
}

export function ThinkingDots() {
  return (
    <div className="flex items-center gap-3" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-5 rounded-full bg-primary animate-dot"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}

export function SpeakingWave() {
  return (
    <span className="flex h-5 items-center gap-1" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="h-full w-1 origin-center rounded-full bg-current animate-wave"
          style={{ animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </span>
  );
}
