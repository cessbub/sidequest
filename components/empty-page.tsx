import Image from "next/image";
import Link from "next/link";

// A list with nothing in it yet: what goes here, and the way to start.
export function EmptyPage({
  art,
  message,
  href,
  action,
}: {
  art: string;
  message: string;
  href: string;
  action: string;
}) {
  return (
    <div className="arrive mt-8 flex max-w-xl flex-col items-center gap-5 rounded-3xl bg-pale-sage p-8 text-center">
      <Image src={art} alt="" width={320} height={256} className="h-auto w-44" />
      <p className="text-lg">{message}</p>
      <Link href={href} className="button">
        {action}
      </Link>
    </div>
  );
}
