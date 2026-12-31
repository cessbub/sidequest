import Image from "next/image";
import type { ReactNode } from "react";

// A round little bird, drawn to match the brand's characters.
function Bird() {
  return (
    <svg aria-hidden="true" viewBox="0 0 520 483" className="h-auto w-full">
      <rect width="520" height="483" fill="#d3e4c8" />
      <circle cx="408" cy="92" r="42" fill="#f7bc3f" />
      <path d="M0 372c130-30 320 24 520-18v129H0Z" fill="#a9c99a" />
      <path
        d="M58 356c140 14 270 10 408-16"
        stroke="#b9791f"
        strokeWidth="16"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M150 262c-34 8-66 34-84 62 40 6 78-4 104-26Z" fill="#8f73cf" />
      <path
        d="M142 250c0-76 58-128 130-128 70 0 124 52 124 122 0 66-52 108-124 108s-130-38-130-102Z"
        fill="#c4aef1"
      />
      <path
        d="M222 336c-14-52 22-104 84-104 46 0 80 26 88 54-14 40-60 66-122 66-18 0-34-6-50-16Z"
        fill="#fbf6e9"
      />
      <path d="M172 244c44-22 92-6 106 40-44 26-92 10-106-40Z" fill="#8f73cf" />
      <path d="m390 206 48 18-46 18Z" fill="#f7bc3f" />
      <circle cx="334" cy="200" r="11" fill="#17402f" />
      <circle cx="338" cy="196" r="3.5" fill="#fff" />
      <ellipse cx="306" cy="228" rx="17" ry="10" fill="#ff8e88" opacity=".7" />
      <path
        d="M252 350v14m40-14v12"
        stroke="#17402f"
        strokeWidth="7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Polaroid({
  caption,
  className,
  delay,
  children,
}: {
  caption: string;
  className: string;
  delay: number;
  children: ReactNode;
}) {
  return (
    <figure
      className={`polaroid drop-in ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
      <figcaption className="pt-1 text-center font-hand text-2xl leading-tight">
        {caption}
      </figcaption>
    </figure>
  );
}

const picture = { alt: "", width: 520, height: 483, sizes: "14rem" } as const;

// Cess's interests, pinned to the page beside the letter.
export function LetterCollage() {
  return (
    <div className="collage">
      <Polaroid
        caption="climbing mountains"
        className="[--turn:-5deg]"
        delay={150}
      >
        <Image {...picture} src="/letter/adventurer.png" alt="" />
      </Polaroid>
      <Polaroid caption="birds at a park" className="[--turn:4deg]" delay={270}>
        <Bird />
      </Polaroid>
      <Polaroid caption="new hobbies" className="[--turn:3deg]" delay={390}>
        <Image {...picture} src="/letter/creator.png" alt="" />
      </Polaroid>
      <Polaroid caption="friends" className="[--turn:-3deg]" delay={510}>
        <Image {...picture} src="/letter/better-friend.png" alt="" />
      </Polaroid>
      <div className="col-span-2 flex items-center justify-around gap-3 max-sm:hidden">
        {["new-food", "mountain-climbed", "place-explored"].map(
          (name, index) => (
            <Image
              key={name}
              src={`/letter/${name}.png`}
              alt=""
              width={260}
              height={250}
              sizes="7rem"
              className="stamp-press h-auto w-24 xl:w-28"
              style={{ animationDelay: `${750 + index * 170}ms` }}
            />
          ),
        )}
      </div>
    </div>
  );
}
