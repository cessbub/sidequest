// What every server action returns when it doesn't open another page.
// null means nothing has gone wrong.
export type ActionResult = {
  message: string;
  link?: { href: string; label: string };
} | null;
