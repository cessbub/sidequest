import Link from "next/link";
import { AlertIcon } from "@/components/icons";
import type { ActionResult } from "@/lib/types";

// Shows what an action said, in place. The empty box stays on the page so
// that screen readers announce the message when it appears.
export function ActionMessage({
  id,
  result,
}: {
  id?: string;
  result: ActionResult;
}) {
  return (
    <div id={id} role="alert">
      {result && (
        <p className="arrive mt-2 flex items-start gap-2 font-semibold">
          <AlertIcon className="mt-0.5 size-5" />
          <span>
            {result.message}{" "}
            {result.link && (
              <Link href={result.link.href} className="underline">
                {result.link.label}
              </Link>
            )}
          </span>
        </p>
      )}
    </div>
  );
}
