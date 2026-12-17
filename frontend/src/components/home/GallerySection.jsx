import Link from "next/link";
import Container from "@/components/ui/Container";
import OptimizedImage from "@/components/ui/OptimizedImage";
import SectionHeading from "@/components/ui/SectionHeading";

export default function GallerySection({ gallery = [] }) {
  if (!gallery.length) return null;

  return (
    <section className="py-5 sm:py-7 lg:py-9" aria-labelledby="gallery-heading">
      <Container>
        <SectionHeading
          eyebrow="@iraaitaa"
          title="Styled in Every Light"
          subtitle={
            <>
              Made for Everyday, Wear It Everywhere.
              <br />
              Explore sleek, minimalist stainless steel pieces, daily stacks styling to everyday durability.
            </>
          }
        />

        <div
          id="gallery-heading"
          className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:gap-4 lg:grid-cols-4"
        >
          {gallery.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group relative aspect-square overflow-hidden border border-border-subtle bg-bg-secondary"
            >
              <OptimizedImage
                src={item.image}
                alt={item.alt}
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-ink/70 p-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <p className="text-[11px] font-medium tracking-wide text-surface">
                  {item.caption}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
