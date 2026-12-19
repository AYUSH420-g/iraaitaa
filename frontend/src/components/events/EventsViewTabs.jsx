import Link from "next/link";
import { ROUTES } from "@/config/routes";

export default function EventsViewTabs({ active = "upcoming" }) {
  const tabs = [
    { key: "upcoming", label: "Upcoming Events", href: ROUTES.EVENTS },
    { key: "past", label: "Past Events", href: ROUTES.PAST_EVENTS },
  ];

  return (
    <nav aria-label="Event sections" className="mt-6 flex flex-wrap gap-3">
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={`inline-flex min-h-10 items-center border px-5 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
              isActive
                ? "border-ink bg-ink text-bg-primary"
                : "border-border-strong bg-surface text-ink hover:border-ink"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
