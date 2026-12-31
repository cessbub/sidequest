import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { TryDeck } from "@/components/try-deck";
import { isSignedIn } from "@/lib/auth";
import { TYPE_DETAILS } from "@/lib/type-details";
import type { CardType } from "@/lib/types";

// From Cess's own life.
const ENTRIES: { type: CardType; text: string; status: "Done" | "Someday" }[] =
  [
    {
      type: "seed",
      text: "Tried to name the birds at Ninoy Aquino Parks and Wildlife Center",
      status: "Done",
    },
    { type: "expedition", text: "Climbed Mt. Kapigpiglatan", status: "Done" },
    { type: "wildcard", text: "Learn golf", status: "Someday" },
  ];

export default async function WelcomePage() {
  if (await isSignedIn()) redirect("/today");

  return (
    <main className="mx-auto max-w-6xl px-5 pt-5 pb-16">
      <div className="flex items-center justify-between">
        <Image
          src="/wordmark.svg"
          alt="Sidequest"
          width={156}
          height={50}
          loading="eager"
        />
        <Link href="/sign-in" className="text-link">
          Sign in
        </Link>
      </div>

      <div className="mt-8 grid items-center gap-10 lg:mt-12 lg:grid-cols-2 lg:gap-14">
        <div>
          <h1 className="max-w-[13ch] text-5xl sm:text-6xl xl:text-7xl">
            Life is happening outside your to-do list.
          </h1>
          <p className="mt-5 max-w-[34rem] text-lg">
            Sidequest deals you five small adventures based on what you want
            more of in your life.
          </p>
          <Link href="/sign-up" className="button mt-7 px-8 text-lg">
            Start your first sidequest
          </Link>
        </div>
        <TryDeck />
      </div>

      <section className="mt-10 grid items-center gap-8 lg:mt-6 lg:grid-cols-2 lg:gap-14">
        <figure className="max-w-[34rem]">
          <blockquote className="font-display text-2xl leading-snug font-medium italic sm:text-3xl">
            &ldquo;I&apos;ve become very good at being intentional about my
            career, but I also want to be intentional about actually
            living.&rdquo;
          </blockquote>
          <figcaption className="mt-3 text-lg font-bold">Cess</figcaption>
        </figure>

        <ul className="space-y-4">
          {ENTRIES.map(({ type, text, status }) => (
            <li key={type} className="odd:-rotate-1 even:rotate-1">
              <div
                className={`sheet playful flex items-center gap-5 p-4 pr-6 ${TYPE_DETAILS[type].sheet}`}
              >
                <Image
                  src={`/${type}.png`}
                  alt=""
                  width={80}
                  height={80}
                  className="character h-16 w-16 flex-none object-contain"
                />
                <div className="min-w-0">
                  <p className="font-bold">{status}</p>
                  <p className="text-lg leading-snug">{text}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
