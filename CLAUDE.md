# Sidequest: instructions for the coding agent

Sidequest deals five quest cards from a person's answer, and helps them save, do and remember them. It is a timed take-home build.

Cess tells you the current phase. Work only on that phase until Cess names the next one.

## Read first

Read the current phase in `docs/designs/IMPLEMENTATION-PLAN.md`, then the documents for it:

| Phase | Also read |
|---|---|
| 1. Accounts | DESIGN (Welcome, Sign up, wording, brand), ARCHITECTURE (all) |
| 2. Prepared deck | DESIGN (Today, Deck, what each action does, wording, brand, accessibility), ARCHITECTURE (stored data to security), AI-SPEC (section 3 and the appendix) |
| 3. Finish | DESIGN (Today, Someday list, Journal, what each action does, wording, artwork), ARCHITECTURE (stored data to how a deck is built) |
| 4. Meet Cess | DESIGN (Welcome) |
| 5. Gemini | AI-SPEC (all), ARCHITECTURE (how a deck is built), PRD (what makes a card good), DESIGN (card types) |
| 6. Edit and motion | DESIGN (Someday list, wording, accessibility), ARCHITECTURE (server actions) |

`docs/designs/PRD.md` explains the reasons. If two documents disagree, stop and ask Cess. Do not pick one.

## Stack

* Next.js 16 with the App Router, TypeScript, Tailwind
* Supabase Auth and Postgres, through `@supabase/ssr`
* Gemini through `@google/genai`, using the Interactions API
* Zod for input checks, Vitest for tests, npm for packages
* Netlify for hosting, deployed by pushing to `main`
* Node 22 or later

Some names have changed recently. Use the new ones:

| Use | Not |
|---|---|
| `proxy.ts` | `middleware.ts`, except as the fallback in ARCHITECTURE |
| Supabase publishable and secret keys | `anon` and `service_role` keys |
| `getClaims()` | `getSession()` on the server |
| `gemini-helium`, or `gemini-3.5-flash-lite` if Cess asks | any model name from memory |

## Commands

```bash
npm run dev
npm run lint
npm run build
npm test
```

`npm test` works once phase 2 adds `lib/deck.test.ts`.

## Rules

1. Build only the current phase. Do not add packages, pages or features that the plan does not list.
2. Every server action except `signUp`, `signIn` and `signOut` checks the signed-in person, then the input, then the quest's state.
3. Use the person's own Supabase session. Use the secret key only to create decks and quests, update decks, and count decks for the limits.
4. Do not push. Tell Cess when a phase is ready, after lint, build and tests pass. Never run the Netlify CLI.
5. Never put a secret in a `NEXT_PUBLIC_` variable, in the code or in a commit. Never open or print `.env.local`.
6. Never log or store a person's answer. Never log a memory or an email address.
7. Show text from people and from Gemini as plain text.
8. If the phrase list matches, or Gemini says the person needs support, show the support message and no cards. This comes before every other rule about cards.
9. If Gemini times out, returns an error or returns something unusable, deal prepared cards. Never show a Gemini error on screen.
10. Never show a count of unfinished quests, an overdue label, a streak or a reminder.
11. Copy wording from DESIGN.md and card text from the AI-SPEC appendix exactly. If something has no wording, ask Cess. Do not write your own.
12. Rules about cards belong in `lib/deck.ts`, with a test. Pages only show results.
13. Add files to a commit by name, not with `git add .`. Never commit anything from `scratch/`.

## Working with Cess

* Before each task, say in one sentence what you will change. One row of a phase's file table is one task.
* After each task, run lint, and tests once `lib/deck.test.ts` exists. Say what passed or failed, and suggest a commit message. Commit only after Cess says yes.
* If something fails twice, stop and explain the likely cause. Do not keep guessing.
* Keep code easy to explain out loud. Cess will change it live in an interview.
* When Cess gives you the minute on the timer, compare it with the plan and say if the phase is over its time.
