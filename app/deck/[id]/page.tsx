import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { Nav } from "@/components/nav";
import { QuestCard } from "@/components/quest-card";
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

type Deck = {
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
      <main className="mx-auto max-w-6xl px-5 py-6">
        <h1 className="sr-only">Your cards</h1>
        <ol className="grid items-start gap-5 lg:grid-cols-5">
          {quests.map((quest, index) => (
            <li key={quest.id} className="mx-auto w-full max-w-80">
              {quest.state === "face_down" ? (
                <QuestCard
                  id={quest.id}
                  state="face_down"
                  position={index + 1}
                  total={quests.length}
                />
              ) : (
                <QuestCard
                  id={quest.id}
                  state={quest.state}
                  type={quest.type}
                  card={{
                    title: quest.title,
                    instructions: quest.instructions,
                    minutes: quest.minutes,
                    cost: quest.cost,
                    first_step: quest.first_step,
                  }}
                  source={quest.source}
                  canSwap={
                    !quest.swapped &&
                    fittingPreparedCards(
                      quest.type,
                      deck.time_minutes,
                      quest.title,
                    ).length > 0
                  }
                />
              )}
            </li>
          ))}
        </ol>

        <div className="mt-8 space-y-2">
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
      .maybeSingle<Deck>(),
    supabase
      .from("quests")
      .select(
        "id, type, title, instructions, minutes, cost, first_step, source, state, swapped",
      )
      .eq("deck_id", deckId)
      .eq("owner_id", userId)
      .overrideTypes<Quest[], { merge: false }>(),
  ]);
  if (!deck || !quests?.length) return null;

  quests.sort((a, b) => CARD_TYPES.indexOf(a.type) - CARD_TYPES.indexOf(b.type));
  return { deck, quests };
}
