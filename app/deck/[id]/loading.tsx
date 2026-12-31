import { PageLoading } from "@/components/page-loading";

export default function DeckLoading() {
  return (
    <PageLoading
      heading="A quest deck made for you"
      headingClass="mb-6 text-center text-4xl lg:mb-8"
      mainClass="pb-10"
    >
      <div className="mx-auto flex max-w-[23rem] flex-wrap justify-center gap-3 lg:max-w-none lg:flex-nowrap lg:gap-5">
        {[0, 1, 2, 3, 4].map((card) => (
          <div
            key={card}
            className="placeholder aspect-[325/480] w-[calc((100%-1.5rem)/3)] lg:w-36"
          />
        ))}
      </div>
    </PageLoading>
  );
}
