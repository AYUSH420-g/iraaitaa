import { ArrowLeft } from "lucide-react";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { ROUTES } from "@/config/routes";

export const metadata = {
  title: "Page Not Found",
  description: "The requested page could not be found.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center py-24">
      <Container>
        <div className="mx-auto max-w-xl border border-border-subtle bg-surface px-6 py-14 text-center sm:px-12">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-gold-text">
            Error 404
          </p>
          <h1 className="mt-4 font-serif text-4xl font-normal text-ink sm:text-5xl">
            Piece Not Found
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
            The page or jewellery piece you are looking for may have moved or is
            no longer available in our current showcase.
          </p>
          <div className="mt-8 flex justify-center">
            <Button href={ROUTES.HOME} variant="primary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Return to Storefront
            </Button>
          </div>
        </div>
      </Container>
    </main>
  );
}
