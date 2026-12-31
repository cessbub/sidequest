import type { CardType } from "@/lib/types";

// The name, meaning and colours of each card type, from DESIGN.md. The sheet
// is the background of an open quest. "on-forest" switches its text to Paper.
export const TYPE_DETAILS: Record<
  CardType,
  { name: string; meaning: string; strip: string; sheet: string }
> = {
  seed: {
    name: "Seed",
    meaning: "A small, low-effort experience",
    strip: "bg-sage",
    sheet: "bg-pale-sage",
  },
  expedition: {
    name: "Expedition",
    meaning: "A bigger adventure for another day",
    strip: "bg-forest text-paper",
    sheet: "bg-forest on-forest",
  },
  rediscovery: {
    name: "Rediscovery",
    meaning: "Something meaningful you've forgotten",
    strip: "bg-lilac",
    sheet: "bg-pale-lilac",
  },
  connection: {
    name: "Connection",
    meaning: "An experience with another person",
    strip: "bg-guava",
    sheet: "bg-pale-guava",
  },
  wildcard: {
    name: "Wildcard",
    meaning: "Something outside your comfort zone",
    strip: "bg-honey",
    sheet: "bg-pale-honey",
  },
};
