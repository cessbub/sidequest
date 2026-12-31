import type { Metadata } from "next";
import Link from "next/link";
import { finishTwoMinuteQuest } from "@/app/actions/quests";
import { DealForm } from "@/components/deal-form";
import { FinishForm } from "@/components/finish-form";
import { Nav } from "@/components/nav";
import { requireUser } from "@/lib/auth";
import { TWO_MINUTE_QUEST } from "@/lib/prepared-cards";

export const metadata: Metadata = { title: "Today | Sidequest" };

export default async function TodayPage() {
  const { supabase, userId } = await requireUser();

  // A deck with the result "none" has no cards to go back to.
  const { data: lastDeck } = await supabase
    .from("decks")
    .select("id")
    .eq("owner_id", userId)
    .neq("result", "none")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <>
      <Nav current="/today" />
      <main className="mx-auto max-w-6xl px-5 py-10">
        <DealForm>
          {lastDeck && (
            <Link href={`/deck/${lastDeck.id}`} className="text-link mt-6">
              Back to your last cards
            </Link>
          )}

          <section className="mt-12 max-w-xl border-t-2 border-forest/20 pt-8">
            <h2 className="text-3xl">Got two minutes?</h2>
            <h3 className="mt-5 text-xl">{TWO_MINUTE_QUEST.title}</h3>
            <p className="mt-2 mb-5">{TWO_MINUTE_QUEST.instructions}</p>
            <FinishForm action={finishTwoMinuteQuest} />
          </section>
        </DealForm>
      </main>
    </>
  );
}
