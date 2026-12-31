import type { Metadata } from "next";
import Link from "next/link";
import { EmptyPage } from "@/components/empty-page";
import { Nav } from "@/components/nav";
import { Stamp } from "@/components/stamp";
import { StampedToast } from "@/components/stamped-toast";
import { requireUser } from "@/lib/auth";
import type { CardType } from "@/lib/types";

export const metadata: Metadata = { title: "Journal | Sidequest" };

type FinishedQuest = {
  id: string;
  type: CardType;
  title: string;
  memory: string | null;
  done_at: string;
};

export default async function JournalPage({
  searchParams,
}: PageProps<"/journal">) {
  const { supabase, userId } = await requireUser();
  // Set when someone has just finished a quest. Its stamp presses down.
  const { stamped } = await searchParams;

  const { data: quests, error } = await supabase
    .from("quests")
    .select("id, type, title, memory, done_at")
    .eq("owner_id", userId)
    .eq("state", "done")
    .order("done_at", { ascending: false })
    .overrideTypes<FinishedQuest[], { merge: false }>();
  if (error) console.error("The journal failed to load:", error.code);

  return (
    <>
      <Nav current="/journal" />
      <main className="mx-auto max-w-6xl px-5 py-6 sm:py-10">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6">
          <h1 className="text-4xl sm:text-5xl">Journal</h1>
          {quests && quests.length > 0 && (
            <Link href="/today" className="text-link">
              Deal my cards
            </Link>
          )}
        </div>
        {error && (
          <p className="mt-6">That didn&apos;t work. Please try again.</p>
        )}
        {quests?.length === 0 && (
          <EmptyPage
            art="/worlds/outdoors.png"
            message="Your first stamp could take two minutes."
            href="/today#two-minutes"
            action="Got two minutes?"
          />
        )}
        <ol className="arrive mt-8 grid gap-6 lg:grid-cols-2">
          {quests?.map((quest, index) => (
            <li
              key={quest.id}
              className="flex flex-col gap-5 rounded-3xl bg-white/60 p-5 ring-1 ring-forest/15 sm:flex-row sm:gap-7 sm:p-6"
            >
              <div className={index % 2 ? "rotate-1" : "-rotate-2"}>
                <Stamp
                  type={quest.type}
                  doneAt={quest.done_at}
                  isNew={index === 0 && stamped !== undefined}
                />
              </div>
              <div className="min-w-0 self-center">
                <h2 className="text-2xl break-words">{quest.title}</h2>
                {quest.memory && (
                  <p className="mt-3 text-lg break-words whitespace-pre-line">
                    {quest.memory}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
        {stamped !== undefined && <StampedToast />}
      </main>
    </>
  );
}
