// Appears near the limit, so a text box never just stops without a reason.
export function CharactersLeft({ text, max }: { text: string; max: number }) {
  const left = max - text.length;
  if (left > max * 0.2) return null;

  return (
    <p className="mt-1 text-right tabular-nums">
      {left === 1 ? "1 character left" : `${left} characters left`}
    </p>
  );
}
