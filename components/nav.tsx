import Image from "next/image";
import Link from "next/link";
import { signOut } from "@/app/actions/auth";

const links = [
  { href: "/today", label: "Today" },
  { href: "/someday", label: "Someday list" },
  { href: "/journal", label: "Journal" },
];

export function Nav({ current }: { current?: string }) {
  return (
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-6">
      <Link href="/today" className="inline-block">
        <Image src="/wordmark.svg" alt="Sidequest" width={156} height={50} loading="eager" />
      </Link>
      <nav className="flex flex-wrap items-center gap-x-4 sm:gap-x-6">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={href === current ? "page" : undefined}
            className="inline-flex min-h-11 items-center font-semibold hover:underline aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-4"
          >
            {label}
          </Link>
        ))}
        <form action={signOut}>
          <button
            type="submit"
            className="min-h-11 cursor-pointer font-semibold hover:underline"
          >
            Sign out
          </button>
        </form>
      </nav>
    </header>
  );
}
