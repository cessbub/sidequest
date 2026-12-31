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
    <header className="mx-auto flex max-w-6xl items-center gap-x-7 px-5 py-5">
      <Link href="/today" className="mr-auto inline-block">
        <Image
          src="/wordmark.svg"
          alt="Sidequest"
          width={156}
          height={50}
          loading="eager"
        />
      </Link>
      {/* On a phone the links move to a bar at the bottom of the screen. */}
      <nav className="bottom-bar flex items-center sm:gap-x-7">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={href === current ? "page" : undefined}
            className="inline-flex min-h-11 items-center justify-center px-2 underline-offset-[0.35em] hover:underline aria-[current=page]:font-bold aria-[current=page]:underline aria-[current=page]:decoration-2 max-sm:min-h-14 max-sm:flex-1"
          >
            {label}
          </Link>
        ))}
      </nav>
      <form action={signOut}>
        <button
          type="submit"
          className="min-h-11 cursor-pointer underline-offset-[0.35em] hover:underline"
        >
          Sign out
        </button>
      </form>
    </header>
  );
}
