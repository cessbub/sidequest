import { PageLoading } from "@/components/page-loading";

export default function JournalLoading() {
  return (
    <PageLoading current="/journal" heading="Journal">
      <div className="mt-8 max-w-3xl space-y-8">
        {[0, 1].map((row) => (
          <div key={row} className="flex flex-col gap-5 sm:flex-row sm:gap-8">
            <div className="placeholder size-44 flex-none" />
            <div className="placeholder h-8 w-56" />
          </div>
        ))}
      </div>
    </PageLoading>
  );
}
