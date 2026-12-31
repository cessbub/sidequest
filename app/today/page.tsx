import type { Metadata } from "next";
import Link from "next/link";
import { DealForm } from "@/components/deal-form";
import { Nav } from "@/components/nav";
import { requireUser } from "@/lib/auth";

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
        <DealForm />
        {lastDeck && (
          <Link href={`/deck/${lastDeck.id}`} className="text-link mt-6">
            Back to your last cards
          </Link>
        )}
      </main>
    </>
  );
}
