import { Suspense } from "react";
import { Camera, MapPin, MessageCircle } from "lucide-react";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import OptimizedImage from "@/components/ui/OptimizedImage";
import Skeleton from "@/components/ui/Skeleton";
import WhatsAppConsentButton from "@/components/ui/WhatsAppConsentButton";
import EventsViewTabs from "@/components/events/EventsViewTabs";
import JsonLd from "@/components/seo/JsonLd";
import { getPastEventsSafe } from "@/services/eventService";
import { buildWhatsAppEnquiryUrl, siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/utils/seo";

export const metadata = buildPageMetadata({
  title: "Past Events",
  description: `Explore highlights and photo galleries from past ${siteConfig.brand.name} fine jewellery exhibitions, pop-ups, and trunk shows across locations.`,
  canonical: ROUTES.PAST_EVENTS,
  keywords: [
    "Iraaitaa past events",
    "Iraaitaa exhibitions gallery",
    "jewellery trunk show photos",
  ],
});

async function PastEventsGallery() {
  const pastEvents = await getPastEventsSafe();

  if (!pastEvents.length) {
    return (
      <div className="mt-10 border border-border-subtle bg-surface px-6 py-14 text-center sm:p-16">
        <Camera
          className="mx-auto h-8 w-8 text-gold-text"
          aria-hidden="true"
        />
        <h2 className="mt-4 font-serif text-2xl font-normal text-ink">
          Past Event Highlights Coming Soon
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
          We will soon share glimpses from our recent jewellery exhibitions and
          pop-up showcases. Check out our upcoming events or reach out for a
          private viewing.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button href={ROUTES.EVENTS} variant="primary" size="md">
            View Upcoming Events
          </Button>
          <WhatsAppConsentButton
            href={buildWhatsAppEnquiryUrl(
              `Hello ${siteConfig.brand.name}, I would like to enquire about your jewellery exhibitions and private viewings.`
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
    <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
      {pastEvents.map((item) => {
        const photos = (item.images || []).slice(0, 2);
        const isSinglePhoto = photos.length === 1;

        return (
          <article
            key={item.id}
            className="flex flex-col border border-border-subtle bg-surface p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-text">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.location}</span>
                </div>
                <h2 className="mt-1.5 font-serif text-2xl font-normal leading-snug text-ink">
                  {item.title}
                </h2>
              </div>
              <span className="border border-border-subtle bg-bg-secondary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                Past Event
              </span>
            </div>

            <div
              className={`mt-5 grid gap-3.5 ${
                isSinglePhoto ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
              }`}
            >
              {photos.map((photo, idx) => (
                <div
                  key={`${item.id}-photo-${idx}`}
                  className={`group relative aspect-[4/5] w-full overflow-hidden border border-border-subtle bg-bg-secondary ${
                    isSinglePhoto ? "mx-auto max-w-sm" : ""
                  }`}
                >
                  <OptimizedImage
                    src={photo.imageUrl}
                    alt={photo.altText || `${item.title} — ${item.location}`}
                    fill
                    sizes={
                      isSinglePhoto
                        ? "(max-width: 1024px) 100vw, 40vw"
                        : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 22vw"
                    }
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
              ))}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function PastEventsFallback() {
  return (
    <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
      {Array.from({ length: 2 }).map((_, idx) => (
        <div
          key={idx}
          className="space-y-4 border border-border-subtle bg-surface p-6"
        >
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-7 w-2/3" />
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Skeleton className="aspect-[4/3] w-full" />
            <Skeleton className="aspect-[4/3] w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PastEventsPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { label: "Events", href: ROUTES.EVENTS },
    { label: "Past Events", href: ROUTES.PAST_EVENTS },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <main className="flex-1 pb-16">
      <Container>
        <Breadcrumbs
          items={[
            { label: "Events", href: ROUTES.EVENTS },
            { label: "Past Events" },
          ]}
        />

        <header className="border-b border-border-subtle pb-8 pt-2">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
            Exhibitions &amp; Showcase Memories
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-ink sm:text-4xl">
            Past Events
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Relive moments from {siteConfig.brand.name}&apos;s curated
            exhibitions, pop-ups, and trunk shows across our hosted locations.
          </p>
          <EventsViewTabs active="past" />
        </header>

        <Suspense fallback={<PastEventsFallback />}>
          <PastEventsGallery />
        </Suspense>
      </Container>
    </main>
    </>
  );
}
