"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { brokenRule, fillDeck, limitReached, pickSwap } from "@/lib/deck";
import { GEMINI_MODEL, writeDeck } from "@/lib/gemini";
import { SOMETHING_ELSE } from "@/lib/messages";
import { TWO_MINUTE_QUEST } from "@/lib/prepared-cards";
import { createAdminClient } from "@/lib/supabase/admin";
import { needsSupport } from "@/lib/support";
import {
  CARD_TYPES,
  TIME_CHOICES,
  type ActionResult,
  type Card,
  type CardType,
  type DeckReason,
  type WrittenCards,
} from "@/lib/types";

const FAILED = { message: SOMETHING_ELSE };
const NOT_FOUND = {
  message: "We couldn't find that.",
  link: { href: "/today", label: "Today" },
};
const TOO_SHORT = "Please write a little more. Three characters is enough.";
const NO_TIME = "Please pick how long you've got.";

const dealSchema = z.object({
  // Browsers send a line break as two characters. Count it as one.
  answer: z
    .string(TOO_SHORT)
    .transform((text) => text.replaceAll("\r\n", "\n").trim())
    .pipe(z.string().min(3, TOO_SHORT).max(200, SOMETHING_ELSE)),
  time: z.coerce
    .number(NO_TIME)
    .refine((time) => TIME_CHOICES.some(({ minutes }) => minutes === time), NO_TIME),
});

const questIdSchema = z.uuid();

const NEEDS_TEXT = "A quest needs a title and instructions.";

const editSchema = z.object({
  title: z.string(NEEDS_TEXT).trim().min(1, NEEDS_TEXT).max(60),
  instructions: z
    .string(NEEDS_TEXT)
    .transform((text) => text.replaceAll("\r\n", "\n").trim())
    .pipe(z.string().min(1, NEEDS_TEXT).max(240)),
});

const memorySchema = z
  .string()
  .transform((text) => text.replaceAll("\r\n", "\n").trim())
  .pipe(z.string().max(500));

export async function dealDeck(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const { userId } = await requireUser();

  const input = dealSchema.safeParse(Object.fromEntries(formData));
  if (!input.success) {
    const { message, path } = input.error.issues[0];
    return { message, field: String(path[0]) };
  }
  const { answer, time } = input.data;

  // The answer is never stored or logged.
  if (needsSupport(answer)) {
    return { message: "", support: true };
  }

  // Without a key, every deck is prepared and no limit applies.
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const admin = createAdminClient();
  const { data: deck, error: deckError } = await admin
    .from("decks")
    .insert({ owner_id: userId, time_minutes: time, used_gemini: hasGemini })
    .select("id")
    .single();
  if (deckError) {
    console.error("dealDeck could not create a deck:", deckError.code);
    return FAILED;
  }

  let written: WrittenCards = {};
  let details: DeckDetails = {};

  if (hasGemini) {
    // This deck is already recorded, so two quick requests can't both slip
    // under a limit.
    const counts = await countDecksToday(admin, userId);
    if (!counts) return FAILED;

    const limit = limitReached(counts.person, counts.app);
    if (limit) {
      details = { used_gemini: false, reason: limit };
    } else {
      const reply = await writeDeck(answer, time);

      // The deck keeps the result "none", which doesn't say why.
      if (reply.outcome === "support") return { message: "", support: true };

      if (reply.outcome === "cards") {
        written = reply.cards;
      } else {
        console.error(`Gemini failed for deck ${deck.id}: ${reply.outcome}`);
      }
      details = {
        model: GEMINI_MODEL,
        duration_ms: reply.durationMs,
        input_tokens: reply.inputTokens,
        output_tokens: reply.outputTokens,
      };
    }
  }

  for (const type of CARD_TYPES) {
    for (const card of written[type] ?? []) {
      const rule = brokenRule(type, card, time);
      if (rule) console.warn(`Rejected ${type} card in deck ${deck.id}: ${rule}`);
    }
  }

  const cards = fillDeck(time, written);
  const { error: questsError } = await admin
    .from("quests")
    .insert(
      cards.map((card) => ({ ...card, owner_id: userId, deck_id: deck.id })),
    );
  if (questsError) {
    console.error("dealDeck could not save its cards:", questsError.code);
    return FAILED;
  }

  const hasGeminiCard = cards.some((card) => card.source === "gemini");
  if (details.model && !hasGeminiCard) details.reason = "failed";

  // Set last, so a deck only counts as dealt once its cards are saved.
  const { error: resultError } = await admin
    .from("decks")
    .update({ ...details, result: hasGeminiCard ? "gemini" : "prepared" })
    .eq("id", deck.id);
  if (resultError) {
    console.error("dealDeck could not set the result:", resultError.code);
    return FAILED;
  }

  redirect(`/deck/${deck.id}`);
}

type DeckDetails = {
  used_gemini?: boolean;
  reason?: DeckReason;
  model?: string;
  duration_ms?: number;
  input_tokens?: number | null;
  output_tokens?: number | null;
};

// Decks that used Gemini since midnight UTC, for this person and for everyone.
async function countDecksToday(
  admin: ReturnType<typeof createAdminClient>,
  userId: string,
) {
  const midnight = new Date();
  midnight.setUTCHours(0, 0, 0, 0);
  const today = () =>
    admin
      .from("decks")
      .select("id", { count: "exact", head: true })
      .eq("used_gemini", true)
      .gte("created_at", midnight.toISOString());

  const [person, app] = await Promise.all([
    today().eq("owner_id", userId),
    today(),
  ]);
  if (person.count === null || app.count === null) {
    console.error("dealDeck could not count today's decks");
    return null;
  }
  return { person: person.count, app: app.count };
}

export async function revealCard(questId: string): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!questIdSchema.safeParse(questId).success) return NOT_FOUND;

  const { data, error } = await supabase
    .from("quests")
    .update({ state: "revealed" })
    .eq("id", questId)
    .eq("owner_id", userId)
    .eq("state", "face_down")
    .select("id");

  return finishUpdate("revealCard", data, error);
}

export async function swapCard(questId: string): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!questIdSchema.safeParse(questId).success) return NOT_FOUND;

  const { data: quest } = await supabase
    .from("quests")
    .select("type, title, spare, decks(time_minutes)")
    .eq("id", questId)
    .eq("owner_id", userId)
    .eq("state", "revealed")
    .eq("swapped", false)
    .maybeSingle<{
      type: CardType;
      title: string;
      spare: Card | null;
      decks: { time_minutes: number } | null;
    }>();
  if (!quest?.decks) return NOT_FOUND;

  const card = pickSwap(
    quest.type,
    quest.decks.time_minutes,
    quest.title,
    quest.spare,
  );
  if (!card) return FAILED;

  const { data, error } = await supabase
    .from("quests")
    .update({
      title: card.title,
      instructions: card.instructions,
      minutes: card.minutes,
      cost: card.cost,
      first_step: card.first_step,
      source: card.source,
      swapped: true,
    })
    .eq("id", questId)
    .eq("owner_id", userId)
    .eq("state", "revealed")
    .eq("swapped", false)
    .select("id");

  return finishUpdate("swapCard", data, error);
}

export async function saveCard(questId: string): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!questIdSchema.safeParse(questId).success) return NOT_FOUND;

  const { data, error } = await supabase
    .from("quests")
    .update({ state: "saved" })
    .eq("id", questId)
    .eq("owner_id", userId)
    .eq("state", "revealed")
    .select("id");

  return finishUpdate("saveCard", data, error);
}

export async function editQuest(
  questId: string,
  formData: FormData,
): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!questIdSchema.safeParse(questId).success) return NOT_FOUND;
  const input = editSchema.safeParse(Object.fromEntries(formData));
  if (!input.success) {
    const empty = input.error.issues.find(
      ({ message }) => message === NEEDS_TEXT,
    );
    return empty
      ? { message: NEEDS_TEXT, field: String(empty.path[0]) }
      : FAILED;
  }

  const { data, error } = await supabase
    .from("quests")
    .update(input.data)
    .eq("id", questId)
    .eq("owner_id", userId)
    .eq("state", "saved")
    .select("id");

  return finishUpdate("editQuest", data, error);
}

export async function letGo(questId: string): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!questIdSchema.safeParse(questId).success) return NOT_FOUND;

  const { data, error } = await supabase
    .from("quests")
    .update({ state: "revealed" })
    .eq("id", questId)
    .eq("owner_id", userId)
    .eq("state", "saved")
    .select("id");

  return finishUpdate("letGo", data, error);
}

export async function finishQuest(
  questId: string,
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!questIdSchema.safeParse(questId).success) return NOT_FOUND;
  const memory = readMemory(formData);
  if (!memory.success) return FAILED;

  // Only a saved quest can be finished, so a double press can't erase a memory.
  const { data, error } = await supabase
    .from("quests")
    .update({
      state: "done",
      done_at: new Date().toISOString(),
      memory: memory.data || null,
    })
    .eq("id", questId)
    .eq("owner_id", userId)
    .eq("state", "saved")
    .select("id");

  if (error) {
    console.error("finishQuest failed:", error.code);
    return FAILED;
  }
  if (!data.length) return NOT_FOUND;

  // Without this, Back would show the quest as still unfinished.
  refresh();
  redirect("/journal?stamped=1");
}

export async function finishTwoMinuteQuest(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const { userId } = await requireUser();
  const memory = readMemory(formData);
  if (!memory.success) return FAILED;

  const { error } = await createAdminClient()
    .from("quests")
    .insert({
      ...TWO_MINUTE_QUEST,
      owner_id: userId,
      source: "prepared",
      state: "done",
      done_at: new Date().toISOString(),
      memory: memory.data || null,
    });

  if (error) {
    console.error("finishTwoMinuteQuest failed:", error.code);
    return FAILED;
  }

  redirect("/journal?stamped=1");
}

// "Skip and stamp it" leaves the memory out, even if something was typed.
function readMemory(formData: FormData) {
  return memorySchema.safeParse(
    formData.has("skip") ? "" : formData.get("memory"),
  );
}

// Each update names the state it expects. If no row changed, the quest is
// missing, someone else's, or already moved on, and all three look the same.
function finishUpdate(
  action: string,
  rows: { id: string }[] | null,
  error: { code: string } | null,
): ActionResult {
  if (error) {
    console.error(`${action} failed:`, error.code);
    return FAILED;
  }
  if (!rows?.length) return NOT_FOUND;

  refresh();
  return null;
}
