import Image from "next/image";

// Three cards in a fan. They are decoration, so screen readers skip them.
export function CardFan({
  cards,
  isShuffling = false,
}: {
  cards: [string, string, string];
  isShuffling?: boolean;
}) {
  return (
    <div aria-hidden="true" className="fan" data-shuffling={isShuffling}>
      {cards.map((src, index) => (
        <Image
          key={index}
          src={src}
          alt=""
          width={474}
          height={700}
          sizes="10rem"
          loading="eager"
        />
      ))}
    </div>
  );
}
