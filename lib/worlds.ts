// The brand book's six worlds, as categories on Today. Pressing a world fills
// the box with its answer and shows its own samples.

export type Sample = { label: string; answer: string };

function wantTo(label: string): Sample {
  return {
    label,
    answer: `I want to ${label[0].toLowerCase()}${label.slice(1)}`,
  };
}

export const WORLDS = [
  {
    id: "outdoors",
    label: "Outdoors",
    answer: "I want more time outdoors",
    samples: [
      wantTo("Get outside after work"),
      wantTo("See a new part of my city"),
      wantTo("Spend time near water"),
      wantTo("Look at the stars"),
    ],
  },
  {
    id: "friends",
    label: "Friends",
    answer: "I want more time with friends",
    samples: [
      wantTo("See my friends more"),
      wantTo("Call people I miss"),
      wantTo("Have people over"),
      wantTo("Do more with my family"),
    ],
  },
  {
    id: "making",
    label: "Making",
    answer: "I want to make more things",
    samples: [
      wantTo("Make something with my hands"),
      wantTo("Draw again"),
      wantTo("Cook something new"),
      wantTo("Write for fun"),
    ],
  },
  {
    id: "learning",
    label: "Learning",
    answer: "I want to learn about new things",
    samples: [
      wantTo("Try food I've never had"),
      wantTo("Hear music I don't know"),
      wantTo("Read for fun again"),
      wantTo("Learn about where I live"),
    ],
  },
  {
    id: "play",
    label: "Play",
    answer: "I want to play more",
    samples: [
      wantTo("Play like a kid again"),
      wantTo("Move my body for fun"),
      wantTo("Try a sport I've never tried"),
      wantTo("Do something silly"),
    ],
  },
  {
    id: "quiet",
    label: "Quiet",
    answer: "I want more quiet time",
    samples: [
      wantTo("Have a slow morning"),
      wantTo("Put my phone down"),
      wantTo("Enjoy being alone"),
      wantTo("Feel less like my job"),
    ],
  },
];

// Shown until someone picks a world.
export const MIXED_SAMPLES: Sample[] = [
  { label: "Surprise me", answer: "Surprise me" },
  wantTo("See my friends more"),
  wantTo("Feel less like my job"),
  wantTo("Get outside after work"),
  wantTo("Make something with my hands"),
  wantTo("Try food I've never had"),
];

export const READY_ANSWERS = new Set(
  [
    ...MIXED_SAMPLES,
    ...WORLDS,
    ...WORLDS.flatMap(({ samples }) => samples),
  ].map(({ answer }) => answer),
);
