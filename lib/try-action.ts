import { unstable_rethrow } from "next/navigation";
import { SOMETHING_ELSE } from "@/lib/messages";
import type { ActionResult } from "@/lib/types";

// Runs a server action from the browser. If the request itself fails, such as
// when a phone loses its signal, the person sees a message in place and keeps
// what they typed.
export async function tryAction(
  run: () => Promise<ActionResult>,
): Promise<ActionResult> {
  try {
    return await run();
  } catch (error) {
    // Next.js opens another page by throwing. Let those through.
    unstable_rethrow(error);
    return { message: SOMETHING_ELSE };
  }
}
