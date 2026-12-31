import { PageLoading } from "@/components/page-loading";

export default function TodayLoading() {
  return (
    <PageLoading
      current="/today"
      heading="What do you want more of in your life?"
      headingClass="max-w-xl text-4xl sm:text-5xl"
    >
      <div className="mt-4 grid grid-cols-1 gap-12 sm:mt-5 lg:grid-cols-[7fr_5fr] lg:gap-16">
        <div className="space-y-6">
          <div className="placeholder h-20" />
          <div className="placeholder h-24" />
          <div className="placeholder h-12 w-3/4" />
          <div className="placeholder h-12 w-1/2" />
        </div>
        <div className="placeholder h-64 max-lg:hidden" />
      </div>
    </PageLoading>
  );
}
