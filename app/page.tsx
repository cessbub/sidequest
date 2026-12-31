import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isSignedIn } from "@/lib/auth";
import { TYPE_DETAILS } from "@/lib/type-details";
import type { CardType } from "@/lib/types";

// From Cess's own life.
const ENTRIES: { type: CardType; text: string; status: "Done" | "Someday" }[] = [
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
    <main className="mx-auto max-w-6xl px-5 py-6">
      <Image
        src="/wordmark.svg"
        alt="Sidequest"
        width={156}
        height={50}
        loading="eager"
      />
      <div className="mt-10 grid items-center gap-12 lg:mt-16 lg:grid-cols-[7fr_5fr] lg:gap-16">
        <div>
          <h1 className="max-w-[16ch] text-5xl sm:text-6xl">
            Life is happening outside your to-do list.
          </h1>
          <figure className="mt-8 max-w-[34rem]">
            <blockquote className="text-xl">
              &ldquo;I&apos;ve become very good at being intentional about my
              career, but I also want to be intentional about actually
              living.&rdquo;
            </blockquote>
            <figcaption className="mt-3 font-display text-2xl font-medium italic">
              Cess
            </figcaption>
          </figure>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/sign-up" className="button">
              Start your first sidequest
            </Link>
            <Link href="/sign-in" className="text-link">
              Sign in
            </Link>
          </div>
        </div>

        <ul className="space-y-5">
          {ENTRIES.map(({ type, text, status }) => (
            <li
              key={type}
              className={`flex items-center gap-5 rounded-xl border-4 p-4 odd:-rotate-1 even:rotate-1 ${TYPE_DETAILS[type].border}`}
            >
              <Image
                src={`/${type}.png`}
                alt=""
                width={80}
                height={80}
                loading="eager"
                className="h-18 w-18 flex-none object-contain"
              />
              <div className="min-w-0">
                <p className="font-bold">{status}</p>
                <p className="text-lg leading-snug">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
