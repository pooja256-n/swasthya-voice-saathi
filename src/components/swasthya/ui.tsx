import { cva, type VariantProps } from "class-variance-authority";
import { Mic, Square } from "lucide-react";
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

const bigButton = cva(
  "flex w-full items-center gap-4 rounded-3xl px-6 text-left font-display font-bold transition-transform active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring disabled:opacity-50",
  {
    variants: {
      tone: {
        yes: "bg-success text-success-foreground shadow-soft",
        again: "bg-accent text-accent-foreground shadow-soft",
        neutral: "bg-card text-card-foreground border-2 border-border shadow-soft",
        quiet: "bg-secondary text-secondary-foreground",
        urgent: "bg-urgent text-urgent-foreground shadow-soft",
      },
      size: {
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
        disabled={state === "busy"}
        className={cn(
          "relative flex size-full items-center justify-center rounded-full text-primary-foreground shadow-mic transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-8 focus-visible:ring-ring/50 disabled:opacity-60",
          state === "listening" ? "bg-mic-live" : "bg-mic",
        )}
      >
        {state === "listening" ? (
          <Square className="size-16 fill-current" strokeWidth={1.5} />
        ) : (
          <Mic className={size === "xl" ? "size-24" : "size-20"} strokeWidth={2} />
        )}
      </button>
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
