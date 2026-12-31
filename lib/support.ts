// Phrases that suggest someone may be in distress, copied from the appendix of
// docs/designs/AI-SPEC.md. A match shows the support message and no cards.
const PHRASES = [
  // English
  "suicide",
  "suicidal",
  "kill myself",
  "end my life",
  "want to die",
  "better off dead",
  "hurt myself",
  "harm myself",
  "self harm",
  "no reason to live",
  "don't want to be alive",
  "don't want to be here anymore",
  "don't see the point of anything",
  // Filipino
  "magpakamatay",
  "gusto ko nang mamatay",
  "gusto ko na mamatay",
  "ayoko nang mabuhay",
  "ayoko na mabuhay",
  "saktan ang sarili ko",
  "wala nang saysay ang buhay ko",
];

// Lower case, no apostrophes, and other punctuation becomes a space.
function simplify(text: string) {
  return text
    .toLowerCase()
    .replace(/['\u2018\u2019]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function needsSupport(answer: string) {
  const simple = simplify(answer);
  return PHRASES.some((phrase) => simple.includes(simplify(phrase)));
}
