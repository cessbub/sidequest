"use client";

import { type ReactNode, useActionState, useState } from "react";
import { dealDeck } from "@/app/actions/quests";
import { ActionMessage } from "@/components/action-message";
import { TIME_CHOICES } from "@/lib/types";

// The children are the rest of the page. They disappear with the form when the
// support message shows, because no card belongs next to it.
export function DealForm({ children }: { children: ReactNode }) {
  const [result, formAction, isPending] = useActionState(dealDeck, null);

  // Kept here because React clears a form after its action runs.
  const [answer, setAnswer] = useState("");
  const [time, setTime] = useState("");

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
    <>
      <form action={formAction} noValidate className="max-w-xl space-y-8">
        <div>
          <h1 id="question" className="mb-5 text-4xl sm:text-5xl">
            What do you want more of in your life?
          </h1>
          <textarea
            name="answer"
            aria-labelledby="question"
            placeholder="I want to..."
            maxLength={200}
            rows={3}
            className="field resize-none text-lg placeholder:text-forest/70"
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
          />
        </div>

        <fieldset>
          <legend className="mb-3 font-semibold">How long have you got?</legend>
          <div className="flex flex-wrap gap-3">
            {TIME_CHOICES.map(({ minutes, label }) => (
              <label key={minutes} className="time-choice">
                <input
                  type="radio"
                  name="time"
                  value={minutes}
                  className="sr-only"
                  checked={time === String(minutes)}
                  onChange={(event) => setTime(event.target.value)}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <ActionMessage result={result} />

        <button type="submit" disabled={isPending} className="button">
          {isPending ? "Shuffling..." : "Deal my cards"}
        </button>
      </form>
      {children}
    </>
  );
}
