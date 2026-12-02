import Link from "next/link";
import { cn } from "@/utils/cn";

const VARIANT_CLASSES = {
  primary:
    "bg-ink text-bg-primary border border-ink hover:bg-gold hover:border-gold hover:text-ink",
  secondary:
    "bg-transparent text-ink border border-border-strong hover:border-ink hover:bg-bg-secondary",
  gold:
    "bg-gold text-ink border border-gold hover:bg-ink hover:border-ink hover:text-bg-primary",
  ghost:
    "bg-transparent text-ink border border-transparent hover:bg-bg-secondary",
};

const SIZE_CLASSES = {
  sm: "min-h-9 px-4 py-2 text-xs tracking-[0.12em]",
  md: "min-h-11 px-6 py-2.5 text-xs tracking-[0.14em]",
  lg: "min-h-12 px-8 py-3.5 text-sm tracking-[0.14em]",
};

export default function Button({
  href,
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...props
}) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 font-medium uppercase transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text disabled:cursor-not-allowed disabled:opacity-50",
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    className
  );

  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
