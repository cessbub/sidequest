import type { Metadata } from "next";
import { Nav } from "@/components/nav";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Today | Sidequest" };

export default async function TodayPage() {
  await requireUser();

  return (
    <>
      <Nav current="/today" />
      <main className="mx-auto max-w-5xl px-5 py-10">
        <h1 className="max-w-[18ch] text-4xl sm:text-5xl">
          What do you want more of in your life?
        </h1>
      </main>
    </>
  );
}
