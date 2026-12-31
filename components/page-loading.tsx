import type { ReactNode } from "react";
import { Nav } from "@/components/nav";

// What a page shows the moment someone presses its link: the menu, the real
// heading and placeholder shapes, until its data arrives.
export function PageLoading({
  current,
  heading,
  headingClass = "text-4xl sm:text-5xl",
  mainClass = "py-6 sm:py-10",
  children,
}: {
  current?: string;
  heading: string;
  headingClass?: string;
  mainClass?: string;
  children: ReactNode;
}) {
  return (
    <>
      <Nav current={current} />
      <main className={`mx-auto max-w-6xl px-5 ${mainClass}`}>
        <h1 className={headingClass}>{heading}</h1>
        <p role="status" className="sr-only">
          Loading...
        </p>
        <div aria-hidden="true">{children}</div>
      </main>
    </>
  );
}
