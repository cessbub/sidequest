import type { CardType } from "@/lib/types";

// The name, meaning and colours of each card type, from DESIGN.md.
export const TYPE_DETAILS: Record<
  CardType,
  { name: string; meaning: string; border: string; strip: string }
> = {
  seed: {
    name: "Seed",
    meaning: "A small, low-effort experience",
    border: "border-sage",
    strip: "bg-sage",
  },
  expedition: {
    name: "Expedition",
    meaning: "A bigger adventure for another day",
    border: "border-forest",
    strip: "bg-forest text-paper",
  },
  rediscovery: {
    name: "Rediscovery",
    meaning: "Something meaningful you've forgotten",
    border: "border-lilac",
    strip: "bg-lilac",
  },
  connection: {
    name: "Connection",
    meaning: "An experience with another person",
    border: "border-guava",
    strip: "bg-guava",
  },
  wildcard: {
    name: "Wildcard",
    meaning: "Something outside your comfort zone",
    border: "border-honey",
    strip: "bg-honey",
  },
};
