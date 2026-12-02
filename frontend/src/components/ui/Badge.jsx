import { cn } from "@/utils/cn";

const BADGE_VARIANTS = {
  neutral: "bg-bg-secondary text-ink border border-border-subtle",
  gold: "bg-gold/15 text-gold-text border border-gold/40",
  dark: "bg-ink text-bg-primary border border-ink",
  outline: "bg-transparent text-muted border border-border-strong",
};

export default function Badge({
  variant = "neutral",
  className = "",
  children,
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.14em]",
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral,
        className
      )}
    >
      {children}
    </span>
  );
}
