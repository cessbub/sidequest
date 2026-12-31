import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

// Where the stars sit in the sky, and when each one twinkles.
const STARS = [
  { left: "12%", top: "36%", delay: "0s" },
  { left: "31%", top: "48%", delay: "1.1s" },
  { left: "55%", top: "34%", delay: "0.6s" },
  { left: "78%", top: "44%", delay: "1.7s" },
  { left: "90%", top: "11%", delay: "0.3s" },
];

// The frame around every account page: the form, and the quest crew at camp.
export function AuthPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col lg:grid lg:grid-cols-2">
      <div className="mx-auto flex w-full max-w-xl flex-col px-5 py-5 lg:px-12">
        <Link href="/" className="inline-block self-start">
          <Image
            src="/wordmark.svg"
            alt="Sidequest"
            width={156}
            height={50}
            loading="eager"
          />
        </Link>
        <div className="my-auto w-full max-w-md py-10">
          <h1 className="text-5xl">{title}</h1>
          {children}
        </div>
      </div>

      <div className="camp relative mt-auto flex flex-col justify-between overflow-hidden bg-lilac lg:m-3 lg:rounded-3xl">
        {STARS.map(({ left, top, delay }) => (
          <span
            key={left}
            aria-hidden="true"
            className="twinkle"
            style={{ left, top, animationDelay: delay }}
          />
        ))}
        <p className="relative px-8 pt-8 font-display text-3xl leading-tight font-medium italic lg:px-12 lg:pt-14 lg:text-5xl">
          Life is more than your main quest.
        </p>
        <Image
          src="/campfire.png"
          alt=""
          width={1500}
          height={845}
          sizes="(width < 64rem) 100vw, 50vw"
          loading="eager"
          className="camp-crew h-auto w-full"
        />
      </div>
    </main>
  );
}
