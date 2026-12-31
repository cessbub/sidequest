import type { Card, CardType } from "@/lib/types";

export type PreparedCard = Card & { type: CardType };

// Approved text, copied from the appendix of docs/designs/AI-SPEC.md.
// The first five are also the examples Gemini sees. The rest never are.
export const PREPARED_CARDS: PreparedCard[] = [
  {
    type: "seed",
    title: "Name three birds",
    instructions:
      "In daylight, go to the nearest park and stay until you've spotted three different birds. Guess each name before you look it up.",
    minutes: 45,
    cost: "Free",
    first_step: "Pick the park now.",
  },
  {
    type: "connection",
    title: "Order for each other",
    instructions:
      "Have lunch with a friend. You order their meal, they order yours, and nobody explains until the food arrives. Ask about allergies first.",
    minutes: 90,
    cost: "The price of lunch",
    first_step: "Text one friend: \"lunch tomorrow? i'm ordering for you\"",
  },
  {
    type: "wildcard",
    title: "Pick the wrong museum",
    instructions:
      "Visit a museum about something you know nothing about. Choose one object and make up its story before you read the label.",
    minutes: 120,
    cost: "The price of a ticket",
    first_step: "Search \"museum near me\" and skip the first one you'd normally choose.",
  },
  {
    type: "rediscovery",
    title: "Play the whole album",
    instructions:
      "Find the album you played most when you were 16. Listen from start to finish with your phone face down.",
    minutes: 45,
    cost: "Free if you already stream music",
    first_step: "Search for the album and save it.",
  },
  {
    type: "expedition",
    title: "Snack at the summit",
    instructions:
      "Join a guided day hike on a beginner trail. Bring one snack you've never tried and don't open it until you reach the top.",
    minutes: 480,
    cost: "Guide and transport",
    first_step: "Message one friend who'd say yes.",
  },
  {
    type: "seed",
    title: "Buy the strange fruit",
    instructions:
      "Buy one fruit you've never tried. Guess how it will taste before the first bite.",
    minutes: 30,
    cost: "The price of a fruit",
    first_step: "Think of a fruit you've seen and never bought.",
  },
  {
    type: "connection",
    title: "Swap one old photo",
    instructions:
      "Call a friend. You each pick an old photo the other has never seen and tell the story behind it.",
    minutes: 30,
    cost: "Free",
    first_step: "Pick your photo.",
  },
  {
    type: "wildcard",
    title: "Draw without looking down",
    instructions:
      "Sit in a cafe and draw one thing on the table without looking at the paper. Sign it and date it.",
    minutes: 30,
    cost: "The price of a drink",
    first_step: "Put a pen in your bag.",
  },
  {
    type: "rediscovery",
    title: "Make the childhood snack",
    instructions:
      "Make a snack you loved as a kid. Notice what's different from how you remember it.",
    minutes: 45,
    cost: "The price of ingredients",
    first_step: "Message someone who might remember how it was made.",
  },
  {
    type: "expedition",
    title: "Lunch in a new town",
    instructions:
      "Pick a town you've never visited that you can reach and leave in a day. Find out what it's known for before you order lunch.",
    minutes: 480,
    cost: "Transport and lunch",
    first_step: "Open a map and pick the town.",
  },
];

export const TWO_MINUTE_QUEST: PreparedCard = {
  type: "seed",
  title: "Name the new thing",
  instructions:
    "Look out of the nearest window until you spot something you've never noticed. Give it a name.",
  minutes: 2,
  cost: "Free",
  first_step: "Stand up.",
};
