import type { Metadata } from "next";
import { Nav } from "@/components/nav";
import { SomedayCard } from "@/components/someday-card";
import { requireUser } from "@/lib/auth";
import type { Card, CardType } from "@/lib/types";

export const metadata: Metadata = { title: "Someday list | Sidequest" };

type SavedQuest = Card & { id: string; type: CardType };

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
      <main className="mx-auto max-w-6xl px-5 py-10">
        <h1 className="text-4xl sm:text-5xl">Someday list</h1>
        {error && (
          <p className="mt-6">That didn&apos;t work. Please try again.</p>
        )}
        {quests?.length === 0 && (
          <p className="mt-6">
            Nothing here yet. Save any card that makes you curious.
          </p>
        )}
        <ul className="mt-8 grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {quests?.map(({ id, type, ...card }) => (
            <li key={id}>
              <SomedayCard id={id} type={type} card={card} />
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
