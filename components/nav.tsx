import Image from "next/image";
import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { BookIcon, BookmarkIcon, StarIcon } from "@/components/icons";

const links = [
  { href: "/today", label: "Today", Icon: StarIcon },
  { href: "/someday", label: "Someday list", Icon: BookmarkIcon },
  { href: "/journal", label: "Journal", Icon: BookIcon },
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
        {links.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={href === current ? "page" : undefined}
            className="nav-link"
          >
            <span className="nav-icon">
              <Icon />
            </span>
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
