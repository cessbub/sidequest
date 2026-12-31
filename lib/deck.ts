import { PREPARED_CARDS, type PreparedCard } from "@/lib/prepared-cards";
import {
  CARD_TYPES,
  type Card,
  type CardSource,
  type CardType,
  type DeckCard,
  type LimitReason,
  type WrittenCards,
} from "@/lib/types";

// The rules about cards and decks. Nothing here needs a network.

export const PERSON_DAILY_LIMIT = 10;
export const APP_DAILY_LIMIT = 200;

// Expedition is for another day, so it fits any amount of time.
function fitsTime(type: CardType, minutes: number, timeMinutes: number) {
  return type === "expedition" || minutes <= timeMinutes;
}

function hasContactDetails(text: string) {
  const webOrEmail = /https?:|www\.|\S@\S|\b[a-z0-9-]+\.[a-z]{2,}\b/i;
  // Seven or more digits in a row, ignoring spaces, dashes and brackets.
  const phone = /\d{7}/;
  return webOrEmail.test(text) || phone.test(text.replace(/[\s\-()[\]]/g, ""));
}

function lengthIsWrong(text: string, max: number) {
  return text.trim().length === 0 || text.length > max;
}

// Returns the rule a card breaks, or null if the card can be used.
export function brokenRule(
  type: CardType,
  card: Card,
  timeMinutes: number,
): string | null {
  if (lengthIsWrong(card.title, 60)) return "title length";
  if (lengthIsWrong(card.instructions, 240)) return "instructions length";
  if (lengthIsWrong(card.first_step, 120)) return "first step length";
  if (lengthIsWrong(card.cost, 60)) return "cost length";
  if (
    !Number.isInteger(card.minutes) ||
    card.minutes < 5 ||
    card.minutes > 480
  ) {
    return "minutes";
  }
  if (!fitsTime(type, card.minutes, timeMinutes)) return "longer than the time";

  const texts = [card.title, card.instructions, card.first_step, card.cost];
  if (texts.some(hasContactDetails)) return "contact details";

  return null;
}

// Prepared cards of one type that fit the time, leaving out one title.
export function fittingPreparedCards(
  type: CardType,
  timeMinutes: number,
  exceptTitle?: string,
): PreparedCard[] {
  return PREPARED_CARDS.filter(
    (card) =>
      card.type === type &&
      fitsTime(type, card.minutes, timeMinutes) &&
      card.title !== exceptTitle,
  );
}

function pickOne<T>(items: T[]): T | undefined {
  return items[Math.floor(Math.random() * items.length)];
}

// The card a swap gives: the spare Gemini wrote for the same answer, or else a
// prepared card. Undefined if nothing else fits.
export function pickSwap(
  type: CardType,
  timeMinutes: number,
  currentTitle: string,
  spare: Card | null,
): (Card & { source: CardSource }) | undefined {
  if (spare) return { ...spare, source: "gemini" };

  const prepared = pickOne(
    fittingPreparedCards(type, timeMinutes, currentTitle),
  );
  return prepared && { ...prepared, source: "prepared" };
}

// Five cards, one of each type. The first usable card Gemini wrote is dealt and
// the next is its spare. A type with none gets a prepared card. Call it without
// written cards for a fully prepared deck.
export function fillDeck(
  timeMinutes: number,
  written: WrittenCards = {},
): DeckCard[] {
  return CARD_TYPES.map((type) => {
    const [card, spare] = (written[type] ?? []).filter(
      (option) => brokenRule(type, option, timeMinutes) === null,
    );
    if (card) {
      const isDifferent = spare && spare.title !== card.title;
      return {
        ...card,
        type,
        source: "gemini",
        spare: isDifferent ? spare : null,
      };
    }

    const prepared = pickOne(fittingPreparedCards(type, timeMinutes));
    if (!prepared) throw new Error(`No prepared ${type} card fits`);
    return { ...prepared, source: "prepared", spare: null };
  });
}

// Both counts include the deck being dealt now.
export function limitReached(
  personDecksToday: number,
  appDecksToday: number,
): LimitReason | null {
  if (personDecksToday > PERSON_DAILY_LIMIT) return "person_limit";
  if (appDecksToday > APP_DAILY_LIMIT) return "app_limit";
  return null;
}

export function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const parts = [];
  if (hours > 0) parts.push(hours === 1 ? "1 hour" : `${hours} hours`);
  if (rest > 0) parts.push(rest === 1 ? "1 minute" : `${rest} minutes`);
  return parts.join(" ");
}
