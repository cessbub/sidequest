import type { Metadata } from "next";
import { Caveat } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { LetterCollage } from "@/components/letter-collage";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Hi, I'm Cess | Sidequest" };

const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"] });

// A letter from Cess. People see it once, right after they make an account.
export default async function HelloPage() {
  await requireUser();

  return (
    <main
      className={`${caveat.variable} mx-auto max-w-6xl overflow-x-clip px-5 pt-5`}
    >
      <Image
        src="/wordmark.svg"
        alt="Sidequest"
        width={156}
        height={50}
        loading="eager"
      />

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[5fr_7fr] lg:gap-14">
        <LetterCollage />

        <article className="letter drop-in [--turn:0deg]">
          <h1 className="font-hand text-4xl leading-tight font-bold tracking-normal not-italic sm:text-5xl">
            Hi, I&apos;m Cess, a serial sidequest-maxxing girly.{" "}
            <span aria-hidden="true">✧</span>
          </h1>
          <p>
            Some days I&apos;m building startups. Other days I&apos;m climbing
            mountains, identifying birds at a park, discovering new hobbies, or
            finding little adventures to go on.
          </p>
          <p>
            I&apos;ve always loved the idea of becoming interesting beyond what
            I do for work. Not because life needs another set of goals, but
            because there&apos;s so much of the world left to experience and so
            many versions of ourselves left to meet.
          </p>
          <p>
            So I built Sidequest, a little corner of the internet that helps you
            turn curiosity into adventures and aspirations into memories.
          </p>
          <p className="font-display text-2xl leading-snug font-medium italic sm:text-3xl">
            Life is more than your main quest.
          </p>
          <p>Let&apos;s go on a few sidequests together.</p>
          <p>
            With love and curiosity,
            <span className="mt-1 block font-hand text-5xl leading-none font-bold">
              Cess <span aria-hidden="true">♡</span>
            </span>
          </p>
          <p className="dotted-line pt-4 font-hand text-2xl leading-snug">
            from one sidequest-maxxing girly to another, cess{" "}
            <span aria-hidden="true">♡</span>
          </p>
        </article>
      </div>

      {/* Stays in view, so nobody has to scroll to move on. */}
      <div className="letter-actions">
        <Link href="/today" className="button max-sm:flex-1">
          Let&apos;s go on a sidequest
        </Link>
        <Link href="/today" className="text-link">
          Skip for now
        </Link>
      </div>
    </main>
  );
}
