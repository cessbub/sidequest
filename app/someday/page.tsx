import type { Metadata } from "next";
import Link from "next/link";
import { EmptyPage } from "@/components/empty-page";
import { Nav } from "@/components/nav";
import { SomedayList, type SavedQuest } from "@/components/someday-list";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Someday list | Sidequest" };

export default async function SomedayPage() {
  const { supabase, userId } = await requireUser();

  const { data: quests, error } = await supabase
    .from("quests")
    .select("id, type, title, instructions, minutes, cost, first_step")
    .eq("owner_id", userId)
    .eq("state", "saved")
    .order("created_at", { ascending: false })
    .order("id")
    .overrideTypes<SavedQuest[], { merge: false }>();
  if (error) console.error("The someday list failed to load:", error.code);

  return (
    <>
      <Nav current="/someday" />
      <main className="mx-auto max-w-6xl px-5 py-6 sm:py-10">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6">
          <h1 className="text-4xl sm:text-5xl">Someday list</h1>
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
            art="/worlds/quiet.png"
            message="Nothing here yet. Save any card that makes you curious."
            href="/today"
            action="Deal my cards"
          />
        )}
        {quests && <SomedayList quests={quests} />}
      </main>
    </>
  );
}
