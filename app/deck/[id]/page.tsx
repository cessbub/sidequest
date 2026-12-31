import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { Deck } from "@/components/deck";
import { Nav } from "@/components/nav";
import { requireUser } from "@/lib/auth";
import {
  PERSON_DAILY_LIMIT,
  fittingPreparedCards,
} from "@/lib/deck";
import {
  CARD_TYPES,
  type Card,
  type CardSource,
  type CardType,
  type DeckReason,
  type QuestState,
} from "@/lib/types";

export const metadata: Metadata = { title: "Your cards | Sidequest" };

type DeckRow = {
  time_minutes: number;
  result: "gemini" | "prepared";
  reason: DeckReason | null;
};

type Quest = Card & {
  id: string;
  type: CardType;
  source: CardSource;
  state: QuestState;
  swapped: boolean;
  spare: Card | null;
};

const PREPARED_LINES: Record<DeckReason | "off", string> = {
  failed:
    "Gemini couldn't write your cards this time, so here are five from our own collection.",
  person_limit: `You've reached today's limit of ${PERSON_DAILY_LIMIT} Gemini decks, so here are five cards from our own collection.`,
  app_limit:
    "Sidequest has reached today's shared limit for Gemini decks, so here are five cards from our own collection.",
  off: "Here are five cards from our own collection.",
};

export default async function DeckPage({ params }: PageProps<"/deck/[id]">) {
  const { supabase, userId } = await requireUser();
  const { id } = await params;

  const found = z.uuid().safeParse(id).success
    ? await loadDeck(supabase, userId, id)
    : null;

  if (!found) {
    return (
      <>
        <Nav />
        <main className="mx-auto max-w-6xl px-5 py-10">
          <h1 className="text-4xl">We couldn&apos;t find that.</h1>
          <Link href="/today" className="text-link mt-4">
            Today
          </Link>
        </main>
      </>
    );
  }

  const { deck, quests } = found;
  const hasGeminiCard = quests.some((quest) => quest.source === "gemini");

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-6xl px-5 pb-10">
        <h1 className="mb-6 text-center text-4xl lg:mb-8">
          A quest deck made for you
        </h1>
        <Deck
          cards={quests.map((quest) => {
            if (quest.state === "face_down") {
              return { id: quest.id, state: quest.state, type: quest.type };
            }
            // The spare stays on the server until someone swaps.
            const { id, state, type, source, swapped, spare, ...card } = quest;
            return {
              id,
              state,
              type,
              source,
              card,
              canSwap:
                !swapped &&
                (spare !== null ||
                  fittingPreparedCards(type, deck.time_minutes, card.title)
                    .length > 0),
            };
          })}
        />

        <div className="mx-auto mt-8 max-w-3xl space-y-1 text-center">
          {hasGeminiCard && <p>Written for you by Gemini</p>}
          {deck.result === "prepared" && (
            <p>{PREPARED_LINES[deck.reason ?? "off"]}</p>
          )}
          <Link href="/today" className="text-link">
            Deal again
          </Link>
        </div>
      </main>
    </>
  );
}

async function loadDeck(
  supabase: Awaited<ReturnType<typeof requireUser>>["supabase"],
  userId: string,
  deckId: string,
) {
  const [{ data: deck }, { data: quests }] = await Promise.all([
    supabase
      .from("decks")
      .select("time_minutes, result, reason")
      .eq("id", deckId)
      .eq("owner_id", userId)
      .neq("result", "none")
      .maybeSingle<DeckRow>(),
    supabase
      .from("quests")
      .select(
        "id, type, title, instructions, minutes, cost, first_step, source, state, swapped, spare",
      )
      .eq("deck_id", deckId)
      .eq("owner_id", userId)
      .overrideTypes<Quest[], { merge: false }>(),
  ]);
  if (!deck || !quests?.length) return null;

  quests.sort((a, b) => CARD_TYPES.indexOf(a.type) - CARD_TYPES.indexOf(b.type));
  return { deck, quests };
}
