"use client";

import Image from "next/image";
import Link from "next/link";
import {
  type ReactNode,
  startTransition,
  useEffect,
  useRef,
  useState,
} from "react";
import { dealDeck } from "@/app/actions/quests";
import { ActionMessage } from "@/components/action-message";
import { CardFan } from "@/components/card-fan";
import { CharactersLeft } from "@/components/characters-left";
import { SubmitButton } from "@/components/submit-button";
import { TIME_CHOICES } from "@/lib/types";
import { useFormAction } from "@/lib/use-form-action";
import { MIXED_SAMPLES, READY_ANSWERS, WORLDS } from "@/lib/worlds";

// The children are the rest of the page. They disappear with the form when the
// support message shows, because no card belongs next to it.
export function DealForm({
  lastDeckHref,
  children,
}: {
  lastDeckHref: string | null;
  children: ReactNode;
}) {
  const form = useFormAction(dealDeck);
  const { result, isPending } = form;

  const [answer, setAnswer] = useState("");
  const [worldId, setWorldId] = useState<string | null>(null);
  const world = WORLDS.find(({ id }) => id === worldId);

  function chooseWorld(chosen: (typeof WORLDS)[number]) {
    setWorldId(chosen.id);
    form.onEdit();
    // A world is enough to deal from, but it never replaces typed words.
    if (answer.trim() === "" || READY_ANSWERS.has(answer)) {
      setAnswer(chosen.answer);
    }
  }

  const [time, setTime] = useState<number>(TIME_CHOICES[0].minutes);

  const answerError = form.errorFor("answer");
  const answerRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (answerError) answerRef.current?.focus();
  }, [answerError]);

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
    <div className="arrive grid grid-cols-1 gap-12 lg:grid-cols-[7fr_5fr] lg:gap-16">
      <form
        // Not "action": React resets a form after its action, which would
        // quietly put the time back to an hour.
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          startTransition(() => form.run(formData));
        }}
        noValidate
        className="min-w-0 space-y-6 sm:space-y-8"
      >
        <div>
          <h1 id="question" className="mb-4 text-4xl sm:mb-5 sm:text-5xl">
            What do you want more of in your life?
          </h1>
          <textarea
            ref={answerRef}
            name="answer"
            aria-invalid={answerError ? true : undefined}
            aria-describedby="answer-error"
            aria-labelledby="question"
            placeholder="I want to..."
            maxLength={200}
            rows={2}
            className="field resize-none text-lg placeholder:text-forest/70"
            value={answer}
            onChange={(event) => {
              setAnswer(event.target.value);
              form.onEdit();
            }}
          />
          <ActionMessage id="answer-error" result={answerError} />
          <CharactersLeft text={answer} max={200} />
          <p id="worlds" className="mt-4 mb-2">
            Need an idea? Pick a world:
          </p>
          <ul
            aria-labelledby="worlds"
            className="swipe-row gap-2 sm:grid sm:grid-cols-6"
          >
            {WORLDS.map((option) => (
              <li key={option.id}>
                <button
                  type="button"
                  aria-pressed={option.id === worldId}
                  onClick={() => chooseWorld(option)}
                  className="world"
                >
                  <Image
                    src={`/worlds/${option.id}.png`}
                    alt=""
                    width={320}
                    height={256}
                    sizes="5rem"
                    loading="eager"
                    className="h-12 w-16 object-contain sm:h-14 sm:w-20"
                  />
                  {option.label}
                </button>
              </li>
            ))}
          </ul>
          <ul
            key={worldId}
            aria-label={world ? `Ideas for ${world.label}` : "Ideas"}
            className="arrive swipe-row mt-3 gap-2"
          >
            {(world?.samples ?? MIXED_SAMPLES).map((sample) => (
              <li key={sample.label}>
                <button
                  type="button"
                  aria-pressed={answer === sample.answer}
                  onClick={() => {
                    setAnswer(sample.answer);
                    form.onEdit();
                  }}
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

        <ActionMessage result={form.formError ?? form.errorFor("time")} />

        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <SubmitButton
            isPending={isPending}
            pendingLabel="Shuffling..."
            className="button w-full text-lg sm:w-auto sm:px-10"
          >
            Deal my cards
          </SubmitButton>
          {lastDeckHref && (
            <Link href={lastDeckHref} className="text-link">
              Back to your last cards
            </Link>
          )}
        </div>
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
