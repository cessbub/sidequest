import Link from "next/link";
import type { ActionResult } from "@/lib/types";

// Shows what an action said, in place. The empty box stays on the page so
// that screen readers announce the message when it appears.
export function ActionMessage({ result }: { result: ActionResult }) {
  return (
    <div role="alert">
      {result && (
        <p className="border-l-4 border-guava pl-3 font-semibold">
          {result.message}{" "}
          {result.link && (
            <Link href={result.link.href} className="underline">
              {result.link.label}
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
