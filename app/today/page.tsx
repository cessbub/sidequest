import type { Metadata } from "next";
import Image from "next/image";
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
      <main className="mx-auto max-w-6xl px-5 py-6 sm:py-10">
        <DealForm lastDeckHref={lastDeck && `/deck/${lastDeck.id}`}>
          <section
            id="two-minutes"
            className="scroll-mt-6 rounded-3xl bg-pale-sage p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-3xl">Got two minutes?</h2>
                <h3 className="mt-4 text-xl">{TWO_MINUTE_QUEST.title}</h3>
              </div>
              <Image
                src="/seed.png"
                alt=""
                width={343}
                height={480}
                sizes="5rem"
                className="h-auto w-16 flex-none"
              />
            </div>
            <p className="mt-2 mb-5">{TWO_MINUTE_QUEST.instructions}</p>
            <FinishForm action={finishTwoMinuteQuest} />
          </section>
        </DealForm>
      </main>
    </>
  );
}
