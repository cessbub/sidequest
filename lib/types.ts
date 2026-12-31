// The order a deck is always shown in.
export const CARD_TYPES = [
  "seed",
  "expedition",
  "rediscovery",
  "connection",
  "wildcard",
] as const;
export type CardType = (typeof CARD_TYPES)[number];

export const TIME_CHOICES = [
  { minutes: 60, label: "An hour" },
  { minutes: 240, label: "An afternoon" },
  { minutes: 480, label: "A day" },
] as const;

export type CardSource = "gemini" | "prepared";
export type QuestState = "face_down" | "revealed" | "saved" | "done";
export type LimitReason = "person_limit" | "app_limit";
export type DeckReason = "failed" | LimitReason;

// The text on a card, whoever wrote it.
export type Card = {
  title: string;
  instructions: string;
  minutes: number;
  cost: string;
  first_step: string;
};

export type DeckCard = Card & {
  type: CardType;
  source: CardSource;
  // The card a swap gives. Null means a swap uses a prepared card.
  spare: Card | null;
};

// What Gemini wrote for each type, best first.
export type WrittenCards = Partial<Record<CardType, Card[]>>;

// What every server action returns when it doesn't open another page.
// null means nothing has gone wrong.
export type ActionResult = {
  message: string;
  // The field the message is about, if it is about one.
  field?: string;
  link?: { href: string; label: string };
  // True when the support message should replace the form.
  support?: boolean;
  // True when an email link has to be opened before the person can go on.
  checkEmail?: boolean;
} | null;
