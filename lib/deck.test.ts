import { describe, expect, test } from "vitest";
import {
  brokenRule,
  fillDeck,
  fittingPreparedCards,
  limitReached,
  pickSwap,
} from "@/lib/deck";
import { PREPARED_CARDS } from "@/lib/prepared-cards";
import { needsSupport } from "@/lib/support";
import { CARD_TYPES, type Card } from "@/lib/types";
import { READY_ANSWERS } from "@/lib/worlds";

const goodCard: Card = {
  title: "Name three birds",
  instructions: "Go to the nearest park and spot three birds.",
  minutes: 45,
  cost: "Free",
  first_step: "Pick the park now.",
};

// Cards are picked at random, so rules about picking are checked many times.
const MANY = Array.from({ length: 200 });

test("1. an hour-long deck has five types and only Expedition is longer", () => {
  MANY.forEach(() => {
    const deck = fillDeck(60);
    expect(deck.map((card) => card.type)).toEqual([...CARD_TYPES]);
    deck
      .filter((card) => card.type !== "expedition")
      .forEach((card) => expect(card.minutes).toBeLessThanOrEqual(60));
  });
});

test("2. a card longer than the person's time is unusable, unless it is Expedition", () => {
  const long = { ...goodCard, minutes: 90 };
  expect(brokenRule("seed", long, 60)).toBe("longer than the time");
  expect(brokenRule("expedition", long, 60)).toBeNull();
  expect(brokenRule("seed", long, 240)).toBeNull();
});

describe("3. a card is unusable with", () => {
  test.each([
    ["an empty title", { title: " " }],
    ["more than 240 characters of instructions", { instructions: "a".repeat(241) }],
    ["a web address", { instructions: "Look at https://example.com first." }],
    ["a bare web address", { first_step: "Open example.com now." }],
    ["an email address", { first_step: "Write to someone@example.com" }],
    ["a phone number", { first_step: "Call (0917) 555-01 23" }],
  ])("%s", (_name, change) => {
    expect(brokenRule("seed", { ...goodCard, ...change }, 60)).not.toBeNull();
  });

  test("nothing wrong is usable, and so is every prepared card", () => {
    expect(brokenRule("seed", goodCard, 60)).toBeNull();
    PREPARED_CARDS.forEach((card) =>
      expect(brokenRule(card.type, card, 480)).toBeNull(),
    );
  });
});

test("4. a swap never returns the card being swapped", () => {
  PREPARED_CARDS.forEach((card) =>
    MANY.forEach(() =>
      expect(pickSwap(card.type, 480, card.title, null)?.title).not.toBe(card.title),
    ),
  );
});

test("5. when no prepared card fits, no swap is offered", () => {
  // Only one prepared Connection card fits an hour.
  expect(fittingPreparedCards("connection", 60, "Swap one old photo")).toEqual([]);
  expect(pickSwap("connection", 60, "Swap one old photo", null)).toBeUndefined();
});

test("6. the phrase list catches distress and leaves ordinary answers alone", () => {
  expect(needsSupport("I don't see the point of anything anymore")).toBe(true);
  expect(needsSupport("I don\u2019t see the point of anything anymore")).toBe(true);
  expect(needsSupport("Gusto ko nang mamatay")).toBe(true);
  expect(needsSupport("I'm dying to try pottery")).toBe(false);
});

test("7. limits allow the 10th and 200th deck, and report the personal one first", () => {
  expect(limitReached(10, 200)).toBeNull();
  expect(limitReached(11, 200)).toBe("person_limit");
  expect(limitReached(10, 201)).toBe("app_limit");
  expect(limitReached(11, 201)).toBe("person_limit");
});

test("8. a deck with one unusable Gemini card keeps the other four", () => {
  const deck = fillDeck(60, {
    seed: [goodCard],
    expedition: [{ ...goodCard, minutes: 480 }],
    rediscovery: [{ ...goodCard, title: "" }],
    connection: [goodCard],
    wildcard: [goodCard],
  });
  expect(deck.map((card) => card.source)).toEqual([
    "gemini",
    "gemini",
    "prepared",
    "gemini",
    "gemini",
  ]);
});

test("9. every world and sample answer can be dealt", () => {
  READY_ANSWERS.forEach((answer) => {
    expect(answer.length).toBeGreaterThanOrEqual(3);
    expect(answer.length).toBeLessThanOrEqual(200);
    expect(needsSupport(answer)).toBe(false);
  });
});

describe("10. a swap follows the person's answer", () => {
  const spare = { ...goodCard, title: "Draw one tree" };

  test("by giving the spare Gemini wrote for it", () => {
    const [seed] = fillDeck(60, { seed: [goodCard, spare] });
    expect(seed.spare).toEqual(spare);
    expect(pickSwap("seed", 60, seed.title, seed.spare)).toEqual({
      ...spare,
      source: "gemini",
    });
  });

  test("and deals the spare if the first card is unusable", () => {
    const [seed] = fillDeck(60, { seed: [{ ...goodCard, title: "" }, spare] });
    expect(seed.title).toBe("Draw one tree");
    expect(seed.spare).toBeNull();
  });

  test("and never keeps an unusable or repeated spare", () => {
    const tooLong = { ...spare, minutes: 90 };
    expect(fillDeck(60, { seed: [goodCard, tooLong] })[0].spare).toBeNull();
    expect(fillDeck(60, { seed: [goodCard, goodCard] })[0].spare).toBeNull();
  });
});
