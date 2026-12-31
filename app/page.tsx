import Image from "next/image";
import Link from "next/link";

export default function WelcomePage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-6">
      <Image
        src="/wordmark.svg"
        alt="Sidequest"
        width={156}
        height={50}
        loading="eager"
      />
      <h1 className="mt-16 max-w-[16ch] text-5xl sm:text-6xl">
        Life is happening outside your to-do list.
      </h1>
      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href="/sign-up" className="button">
          Start your first sidequest
        </Link>
        <Link href="/sign-in" className="text-link">
          Sign in
        </Link>
      </div>
    </main>
  );
}
