export default function HelloLoading() {
  return (
    <main className="mx-auto max-w-6xl px-5 pt-5">
      <p role="status" className="sr-only">
        Loading...
      </p>
      <div
        aria-hidden="true"
        className="mt-20 grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-14"
      >
        <div className="placeholder h-96 max-lg:hidden" />
        <div className="placeholder h-[32rem]" />
      </div>
    </main>
  );
}
