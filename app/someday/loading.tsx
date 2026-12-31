import { PageLoading } from "@/components/page-loading";

export default function SomedayLoading() {
  return (
    <PageLoading current="/someday" heading="Someday list">
      <div className="mt-8 max-w-4xl space-y-6">
        <div className="placeholder h-80" />
        <div className="placeholder h-80" />
      </div>
    </PageLoading>
  );
}
