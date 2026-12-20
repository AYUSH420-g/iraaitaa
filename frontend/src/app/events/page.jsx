import { Suspense } from "react";
import { Calendar, Clock, MapPin, MessageCircle } from "lucide-react";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import WhatsAppConsentButton from "@/components/ui/WhatsAppConsentButton";
import EventsViewTabs from "@/components/events/EventsViewTabs";
import JsonLd from "@/components/seo/JsonLd";
import { getUpcomingEventsSafe } from "@/services/eventService";
import { buildWhatsAppEnquiryUrl, siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/utils/seo";

export const metadata = buildPageMetadata({
  title: "Upcoming Events",
  description: `Discover upcoming ${siteConfig.brand.name} jewellery exhibitions, trunk shows, and curated pop-up showcases.`,
  canonical: ROUTES.EVENTS,
  keywords: [
    "Iraaitaa events",
    "jewellery exhibition Ahmedabad",
    "trunk show Iraaitaa",
  ],
});

function formatEventDate(dateStr) {
  if (!dateStr) return "";
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

async function UpcomingEventsList() {
  const events = await getUpcomingEventsSafe();

  if (!events.length) {
    return (
      <div className="mt-10 border border-border-subtle bg-surface px-6 py-14 text-center sm:p-16">
        <Calendar
          className="mx-auto h-8 w-8 text-gold-text"
          aria-hidden="true"
        />
        <h2 className="mt-4 font-serif text-2xl font-normal text-ink">
          No Upcoming Events Scheduled
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
          Our next private exhibition and jewellery showcase dates will be
          announced soon. In the meantime, explore our latest fine jewellery or
          reach out for a personal consultation.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button href={ROUTES.PRODUCTS} variant="primary" size="md">
            Explore Jewellery
          </Button>
          <Button href={ROUTES.PAST_EVENTS} variant="secondary" size="md">
            View Past Events
          </Button>
          <WhatsAppConsentButton
            href={buildWhatsAppEnquiryUrl(
              `Hello ${siteConfig.brand.name}, I would like to know about upcoming jewellery exhibitions and private viewings.`
            )}
            className="inline-flex min-h-11 items-center gap-2 border border-border-strong bg-surface px-5 text-xs font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink"
          >
            <MessageCircle className="h-4 w-4 text-gold-text" aria-hidden="true" />
            Enquire on WhatsApp
          </WhatsAppConsentButton>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => {
        const formattedDate = formatEventDate(event.eventDate);
        const enquiryUrl = buildWhatsAppEnquiryUrl(
          `Hello ${siteConfig.brand.name}, I would like to RSVP / enquire about the upcoming event "${event.name}" on ${formattedDate} at ${event.location}.`
        );

        return (
          <article
            key={event.id}
            className="flex flex-col justify-between border border-border-subtle bg-surface p-6 transition-colors hover:border-border-strong"
          >
            <div>
              <div className="inline-flex items-center gap-1.5 border border-gold/40 bg-gold/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-text">
                Upcoming Event
              </div>

              <h2 className="mt-4 font-serif text-2xl font-normal leading-snug text-ink">
                {event.name}
              </h2>

              <dl className="mt-5 space-y-3 border-t border-border-subtle pt-4 text-sm">
                <div className="flex items-start gap-2.5">
                  <Calendar
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-text"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="sr-only">Date</dt>
                    <dd className="font-medium text-ink">{formattedDate}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-text"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="sr-only">Time</dt>
                    <dd className="text-ink">{event.eventTime}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-text"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="sr-only">Location</dt>
                    <dd className="text-muted">{event.location}</dd>
                  </div>
                </div>
              </dl>

              {event.description ? (
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  {event.description}
                </p>
              ) : null}
            </div>

            <div className="mt-6 border-t border-border-subtle pt-4">
              <WhatsAppConsentButton
                href={enquiryUrl}
                className="inline-flex min-h-10 w-full items-center justify-center gap-2 border border-ink bg-ink px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-bg-primary transition-colors hover:border-gold hover:bg-gold hover:text-ink"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                RSVP / Enquire
              </WhatsAppConsentButton>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function EventsFallback() {
  return (
    <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="border border-border-subtle bg-surface p-6 space-y-4"
        >
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
  );
}

export default function EventsPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { label: "Events", href: ROUTES.EVENTS },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <main className="flex-1 pb-16">
      <Container>
        <Breadcrumbs items={[{ label: "Events" }]} />

        <header className="border-b border-border-subtle pb-8 pt-2">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
            Exhibitions &amp; Trunk Shows
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-ink sm:text-4xl">
            Upcoming Events
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Experience {siteConfig.brand.name} jewellery in person at our
            upcoming exhibitions, festive showcases, and curated pop-ups.
          </p>
          <EventsViewTabs active="upcoming" />
        </header>

        <Suspense fallback={<EventsFallback />}>
          <UpcomingEventsList />
        </Suspense>
      </Container>
    </main>
    </>
  );
}
