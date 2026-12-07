import Container from "@/components/ui/Container";
import Skeleton from "@/components/ui/Skeleton";

export default function EventsLoading() {
  return (
    <main className="flex-1 pb-16 pt-8">
      <Container>
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-4 h-10 w-64" />
        <Skeleton className="mt-3 h-5 w-96 max-w-full" />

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
      </Container>
    </main>
  );
}
