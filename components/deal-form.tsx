"use client";

import {
  type ReactNode,
  startTransition,
  useActionState,
  useState,
} from "react";
import { dealDeck } from "@/app/actions/quests";
import { ActionMessage } from "@/components/action-message";
import { CardFan } from "@/components/card-fan";
import { SAMPLE_ANSWERS } from "@/lib/sample-answers";
import { tryAction } from "@/lib/try-action";
import { TIME_CHOICES, type ActionResult } from "@/lib/types";

// The children are the rest of the page. They disappear with the form when the
// support message shows, because no card belongs next to it.
export function DealForm({ children }: { children: ReactNode }) {
  const [result, formAction, isPending] = useActionState(
    (previous: ActionResult, formData: FormData) =>
      tryAction(() => dealDeck(previous, formData)),
    null,
  );

  const [answer, setAnswer] = useState("");
  const [time, setTime] = useState<number>(TIME_CHOICES[0].minutes);

  if (result?.support) {
    return (
      <p role="alert" className="max-w-prose text-xl">
        It sounds like things may be hard right now, and a deck of cards
        isn&apos;t enough help for that. If you might be in danger, please call
        your local emergency number now. You can find someone to talk to at{" "}
        <a href="https://findahelpline.com" className="font-semibold underline">
          findahelpline.com
        </a>
        , or reach out to someone you trust.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-[7fr_5fr] lg:gap-16">
      <form
        // Not "action": React resets a form after its action, which would
        // quietly put the time back to an hour.
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          startTransition(() => formAction(formData));
        }}
        noValidate
        className="min-w-0 space-y-8"
      >
        <div>
          <h1 id="question" className="mb-5 text-4xl sm:text-5xl">
            What do you want more of in your life?
          </h1>
          <textarea
            name="answer"
            aria-labelledby="question"
            placeholder="I want to..."
            maxLength={200}
            rows={2}
            className="field resize-none text-lg placeholder:text-forest/70"
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
          />
          <p id="samples" className="mt-3 mb-2">
            Or start with one of these:
          </p>
          {/* On a phone, two rows to swipe, so the main button stays in view. */}
          <ul
            aria-labelledby="samples"
            className="flex flex-wrap gap-2 max-sm:-mx-5 max-sm:grid max-sm:snap-x max-sm:grid-flow-col max-sm:grid-rows-2 max-sm:justify-start max-sm:overflow-x-auto max-sm:px-5 max-sm:py-1 max-sm:[scrollbar-width:none]"
          >
            {SAMPLE_ANSWERS.map((sample) => (
              <li key={sample.label} className="flex-none snap-start scroll-ml-5">
                <button
                  type="button"
                  aria-pressed={answer === sample.answer}
                  onClick={() => setAnswer(sample.answer)}
                  className="choice whitespace-nowrap"
                >
                  {sample.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <fieldset>
          <legend className="mb-2 font-semibold">How long have you got?</legend>
          <div className="flex flex-wrap gap-2">
            {TIME_CHOICES.map(({ minutes, label }) => (
              <label key={minutes} className="choice">
                <input
                  type="radio"
                  name="time"
                  value={minutes}
                  className="sr-only"
                  checked={time === minutes}
                  onChange={() => setTime(minutes)}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <ActionMessage result={result} />

        <button
          type="submit"
          disabled={isPending}
          className="button w-full text-lg sm:w-auto sm:px-10"
        >
          {isPending ? "Shuffling..." : "Deal my cards"}
        </button>
      </form>

      <div className="space-y-8">
        {/* On a phone the cards only appear, over the page, while they shuffle. */}
        <div
          className={
            isPending
              ? "max-lg:fixed max-lg:inset-0 max-lg:z-30 max-lg:grid max-lg:place-content-center max-lg:bg-paper"
              : "max-lg:hidden"
          }
        >
          <CardFan
            cards={["/card-back.png", "/card-back.png", "/card-back.png"]}
            isShuffling={isPending}
          />
          {isPending && (
            <p className="mt-4 text-center font-display text-2xl italic lg:hidden">
              Shuffling...
            </p>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
