import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { CardFan } from "@/components/card-fan";

// The frame around Sign up and Sign in.
export function AuthPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-6xl px-5 py-5">
      <Link href="/" className="inline-block">
        <Image
          src="/wordmark.svg"
          alt="Sidequest"
          width={156}
          height={50}
          loading="eager"
        />
      </Link>
      <div className="mt-10 grid items-center gap-16 lg:mt-16 lg:grid-cols-[7fr_5fr]">
        <div className="w-full max-w-md">
          <h1 className="text-5xl">{title}</h1>
          {children}
        </div>
        <div className="max-lg:hidden">
          <CardFan
            cards={[
              "/cards/seed.png",
              "/cards/wildcard.png",
              "/cards/connection.png",
            ]}
          />
        </div>
      </div>
    </main>
  );
}
