"use client";

import { useEffect } from "react";
import { RefreshCw } from "lucide-react";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    if (error) {
      console.error("Application error boundary caught:", error);
    }
  }, [error]);

  return (
    <main className="flex flex-1 items-center py-24">
      <Container>
        <div className="mx-auto max-w-lg border border-border-subtle bg-surface p-8 text-center sm:p-12">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
            Unexpected Interruption
          </p>
          <h1 className="mt-3 font-serif text-3xl text-ink sm:text-4xl">
            Something went wrong
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            We encountered an unexpected issue while loading this view. Please
            try again, or return to the storefront home.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button onClick={() => reset()} variant="primary">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Try Again
            </Button>
            <Button href="/" variant="secondary">
              Return Home
            </Button>
          </div>
        </div>
      </Container>
    </main>
  );
}
