import { cn } from "@/utils/cn";

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  as: HeadingTag = "h2",
  headingId,
  className = "",
}) {
  const alignment =
    align === "left" ? "text-left items-start" : "text-center items-center";

  return (
    <div className={cn("flex flex-col gap-3", alignment, className)}>
      {eyebrow ? (
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
          {eyebrow}
        </p>
      ) : null}
      <HeadingTag
        id={headingId}
        className="font-serif text-3xl font-normal leading-tight text-ink sm:text-4xl"
      >
        {title}
      </HeadingTag>
      {subtitle ? (
        <p
          className={cn(
            "max-w-2xl text-sm leading-relaxed text-muted sm:text-base",
            align === "center" ? "mx-auto" : ""
          )}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
