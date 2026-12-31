"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { fillDeck, pickSwap } from "@/lib/deck";
import { TWO_MINUTE_QUEST } from "@/lib/prepared-cards";
import { createAdminClient } from "@/lib/supabase/admin";
import { needsSupport } from "@/lib/support";
import { TIME_CHOICES, type ActionResult, type CardType } from "@/lib/types";

const SOMETHING_ELSE = { message: "That didn't work. Please try again." };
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
    .pipe(z.string().min(3, TOO_SHORT).max(200, SOMETHING_ELSE.message)),
  time: z.coerce
    .number(NO_TIME)
    .refine((time) => TIME_CHOICES.some(({ minutes }) => minutes === time), NO_TIME),
});

const questIdSchema = z.uuid();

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
    return { message: input.error.issues[0].message };
  }
  const { answer, time } = input.data;

  // The answer is never stored or logged.
  if (needsSupport(answer)) {
    return { message: "", support: true };
  }

  const admin = createAdminClient();
  const { data: deck, error: deckError } = await admin
    .from("decks")
    .insert({ owner_id: userId, time_minutes: time, used_gemini: false })
    .select("id")
    .single();
  if (deckError) {
    console.error("dealDeck could not create a deck:", deckError.code);
    return SOMETHING_ELSE;
  }

  const cards = fillDeck(time).map((card) => ({
    ...card,
    owner_id: userId,
    deck_id: deck.id,
  }));
  const { error: questsError } = await admin.from("quests").insert(cards);
  if (questsError) {
    console.error("dealDeck could not save its cards:", questsError.code);
    return SOMETHING_ELSE;
  }

  // Set last, so a deck only counts as dealt once its cards are saved.
  const { error: resultError } = await admin
    .from("decks")
    .update({ result: "prepared" })
    .eq("id", deck.id);
  if (resultError) {
    console.error("dealDeck could not set the result:", resultError.code);
    return SOMETHING_ELSE;
  }

  redirect(`/deck/${deck.id}`);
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
    .select("type, title, decks(time_minutes)")
    .eq("id", questId)
    .eq("owner_id", userId)
    .eq("state", "revealed")
    .eq("swapped", false)
    .maybeSingle<{
      type: CardType;
      title: string;
      decks: { time_minutes: number } | null;
    }>();
  if (!quest?.decks) return NOT_FOUND;

  const card = pickSwap(quest.type, quest.decks.time_minutes, quest.title);
  if (!card) return SOMETHING_ELSE;

  const { data, error } = await supabase
    .from("quests")
    .update({
      title: card.title,
      instructions: card.instructions,
      minutes: card.minutes,
      cost: card.cost,
      first_step: card.first_step,
      source: "prepared",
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
  if (!memory.success) return SOMETHING_ELSE;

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
    return SOMETHING_ELSE;
  }
  if (!data.length) return NOT_FOUND;

  redirect("/journal");
}

export async function finishTwoMinuteQuest(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const { userId } = await requireUser();
  const memory = readMemory(formData);
  if (!memory.success) return SOMETHING_ELSE;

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
    return SOMETHING_ELSE;
  }

  redirect("/journal");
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
    return SOMETHING_ELSE;
  }
  if (!rows?.length) return NOT_FOUND;

  refresh();
  return null;
}
