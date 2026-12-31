# Sidequest: implementation plan

This document owns the order of work, the time for each part, the files and the tests. The other documents own what each part must do.

## Setup this plan relies on

The times below assume all of these are in place.

* An empty public GitHub repository called `sidequest`, cloned to a folder of the same name on branch `main`. The build happens there, with Claude Code opened in that folder
* A Supabase project in US East (Ohio), with Confirm Email and CAPTCHA off
* A Netlify project connected to that repository, with public visibility. Enter the build settings from [ARCHITECTURE.md](ARCHITECTURE.md) by hand, because Netlify cannot detect an app in an empty repository
* At least 240 Netlify credits left this month. The build uses about 9 live deploys, or 135 credits
* A Gemini key whose project has billing on, a positive balance if it is prepaid, and a spending cap. One test message to `gemini-helium` has worked with this key
* The values of the four variables in ARCHITECTURE, saved in a password manager and set in Netlify
* Node 22 or later
* A visible 2-hour timer

## The 2 hours

| Minutes | Phase | Finished when |
|---|---|---|
| 0 to 3 | 0. Start | The first commits are pushed |
| 3 to 22 | 1. Accounts, live | A stranger can sign up, sign out and sign in on the live site |
| 22 to 51 | 2. Prepared deck | Someone can deal, reveal, swap and save on the live site |
| 51 to 67 | 3. Finish and remember | A finished quest shows its stamp and memory in the journal |
| 67 to 74 | 4. Meet Cess | The first screen shows Cess's name, quote and three entries |
| 74 to 91 | 5. Gemini | A real answer gets Gemini cards, and a wrong key gets prepared ones |
| 91 to 100 | 6. Edit and motion | A saved quest can be edited, and cards flip |
| 100 to 112 | 7. Check and explain | The live checks pass and the README is true |
| 112 to 120 | Spare | Used only to fix what phase 7 or the security review found |

### Rules for every phase

1. Commit after every task. One row of a file table is one task.
2. Before each push, run `npm run lint`, `npm run build` and `npm test` once `lib/deck.test.ts` exists. All must pass.
3. Cess pushes at the end of the phase. Every push to `main` is a live deploy that uses credits.
4. Start the next phase while Netlify builds. When the deploy finishes, Cess does the phase's check on the live site, unless the check says otherwise.

### Rules for running late

* **Minute 46:** if phase 2 is not nearly done, leave out the two-minute quest from phase 3. Use the replacement text for the empty journal in [DESIGN.md](DESIGN.md).
* **Minute 51:** if phase 2 is still not done, leave out Swap too. List anything left out in the README, and remove its line about swapped cards if Swap is gone.
* **Minute 91:** if the phase 5 check has not passed, turn Gemini off. Delete `GEMINI_API_KEY` in Netlify, change the sign-up line as DESIGN says, and correct the README.
* **Minute 100:** start phase 7, whatever state phase 6 is in. Discard phase 6 work that is not finished. Add no features after this.
* **Minute 115:** last push, so that the deploy finishes in time.
* **Minute 120:** stop. After this, do not commit, deploy, or change a Supabase, Netlify or Gemini setting.

## Phases

### Phase 0. Start

1. Make the empty commit with Casper's command: `git commit --allow-empty -m "Start take-home"`.
2. Add `docs/designs/` and commit it as "Add planning documents".
3. Push. Netlify has no app to build yet, so ignore a failed deploy.

### Phase 1. Accounts, live

**First, add the Next.js starter.** Create it somewhere else, so that it cannot overwrite anything in the repository:

1. In a temporary folder, run `create-next-app` with TypeScript, Tailwind, ESLint, the App Router, npm and the `@/*` alias. Turn off the `src` folder, React Compiler, generated agent files, Git and package installation.
2. Copy everything except its `README.md` into the `sidequest` folder. Add Sidequest's own `README.md` and `CLAUDE.md`.
3. Add an exception to `.gitignore` so that `.env.example` is committed. All other `.env` files stay ignored.
4. Run `npm install` and commit.
5. Cess creates `.env.local` with the four values. The agent never reads or prints it.

| File | What it does |
|---|---|
| `.env.example` | The four variable names, without values |
| `lib/supabase/server.ts` | Supabase for server code, using the person's session |
| `proxy.ts`, `lib/supabase/proxy.ts` | Renews the session, and nothing else |
| `lib/auth.ts` | The shared session check |
| `app/layout.tsx`, `app/globals.css`, `app/icon.png`, `public/wordmark.svg` | Fonts, brand colours, page background, icon and wordmark |
| `app/page.tsx` | For now, the heading and links to Sign up and Sign in |
| `app/actions/auth.ts` | `signUp`, `signIn`, `signOut` |
| `components/auth-form.tsx` | The form both pages use. Shows messages in place |
| `app/sign-up/page.tsx`, `app/sign-in/page.tsx` | The two pages |
| `components/nav.tsx` | The menu. For now, Today and Sign out. Each private page draws it, not the shared layout |
| `app/today/page.tsx` | A heading for now |

Packages to add: `@supabase/supabase-js`, `@supabase/ssr` and `zod`.

**Push twice in this phase.** Push first as soon as the starter and `proxy.ts` build on the laptop, before the forms are finished. If Netlify fails on `proxy.ts`, use the fallbacks under "Deploying" in ARCHITECTURE. Push again when the forms are finished.

**Check:** in a private window, sign up with a new email, sign out and sign back in. An unticked age box is refused. `/today` leads to Sign in when signed out.

### Phase 2. Prepared deck

| File | What it does |
|---|---|
| `supabase/migrations/0001_init.sql` | Both tables, row-level security, access for each role and the limits in ARCHITECTURE. Run it in the Supabase SQL editor. If it needs a change before the phase 2 push, drop both tables and run it again |
| `lib/types.ts` | Card types, states and time choices |
| `lib/prepared-cards.ts` | The 10 prepared cards and the two-minute quest. Copy the text exactly from the appendix of [AI-SPEC.md](AI-SPEC.md). Do not write or change a card |
| `lib/support.ts` | The phrase check. Copy the list from the same appendix |
| `lib/deck.ts` | Rules that need no network: which prepared card fits, whether a card is usable, how a deck is filled, and whether a limit is reached |
| `vitest.config.ts`, `package.json` | The `@/` alias, and a `test` command that runs once and stops |
| `lib/deck.test.ts` | The tests below |
| `lib/supabase/admin.ts` | Supabase with the secret key and no session. Marked `server-only`. Tested files never import it |
| `app/actions/quests.ts` | `dealDeck` with steps 1, 2, 6 and 7 of "How a deck is built". Until phase 5, always follow step 2, even though a key is set. Also `revealCard`, `swapCard` and `saveCard` |
| `components/deal-form.tsx` | The question, the time choice, "Shuffling..." and the support message |
| `components/quest-card.tsx`, `public/` images | Face-down and revealed cards |
| `app/today/page.tsx` | The form, and the link back to the latest deck |
| `app/deck/[id]/page.tsx` | The five cards, and the line under them for every result and reason in DESIGN, including the Gemini ones used from phase 5 |

Packages to add: `vitest` and `server-only`.

**Tests:**

1. A 60-minute deck has five types, and no card except Expedition is longer than 60 minutes.
2. A card longer than the person's time is unusable, unless it is Expedition.
3. A card with an empty title, more than 240 characters of instructions, a web address, an email address or a phone number is unusable.
4. A swap never returns the card being swapped.
5. When no prepared card fits, no swap is offered.
6. "I don't see the point of anything anymore" and "Gusto ko nang mamatay" are caught. "I'm dying to try pottery" is not.
7. A person's 10th Gemini deck is allowed and the 11th is not. The same goes for the 200th and 201st for everyone. When both limits are passed, the personal one is reported.

**Check:** cards stay revealed after a refresh. A second account that opens the first account's deck address sees "We couldn't find that."

**After the push, Cess starts one review agent that has not seen the build.** It checks whether one person can read or change another's data, and whether every action checks ownership. Phase 3 carries on meanwhile. Fix anything it confirms before the next push.

### Phase 3. Finish and remember

| File | What it does |
|---|---|
| `app/actions/quests.ts` | Adds `letGo`, `finishQuest` and `finishTwoMinuteQuest` |
| `components/finish-form.tsx` | The memory box and its two buttons |
| `components/stamp.tsx` | The stamp, with its date in the person's own time zone |
| `app/someday/page.tsx` | Saved quests. Leave out **Edit** until phase 6 |
| `app/journal/page.tsx` | Finished quests |
| `app/today/page.tsx`, `components/nav.tsx` | Adds the two-minute quest, and the Someday list and Journal links |

**Check:** finish one quest with a memory and one without, let one go, and do the two-minute quest. Each finished quest has a stamp. No page shows a count of unfinished quests.

### Phase 4. Meet Cess

| File | What it does |
|---|---|
| `app/page.tsx` | Heading, quote, three entries and two links. Signed-in people go to Today |

**Check:** someone who has never heard of Sidequest can say who made it and why after 10 seconds.

### Phase 5. Gemini

| File | What it does |
|---|---|
| `lib/gemini.ts` | The instructions, the response shape, the `low` thinking level, `store` false, the model name, and one 12-second deadline with the library's retries off. Marked `server-only` |
| `app/actions/quests.ts` | `dealDeck` follows all seven steps, including both limits |
| `lib/deck.test.ts` | Adds test 8: a deck with one unusable Gemini card keeps the other four |

Package to add: `@google/genai`.

**Check, on the laptop:** put a wrong `GEMINI_API_KEY` in `.env.local` and confirm that prepared cards appear with the "Gemini couldn't write your cards" line. Put the right key back. After `npm run build`, Cess searches the `.next/static` folder for the first 10 characters of each secret key. There must be no match.

**Check, on the live site:** with a new account, run test answers 1 to 6 from AI-SPEC. Write the scores in the README under "What works".

### Phase 6. Edit and motion

| File | What it does |
|---|---|
| `app/actions/quests.ts` | Adds `editQuest` |
| `components/edit-form.tsx`, `app/someday/page.tsx` | Title and instructions, and the **Edit** button |
| `components/quest-card.tsx`, `components/stamp.tsx`, `app/globals.css` | The flip and the stamp press, both off when the device asks for less motion |

**Check:** an edit survives a refresh, and an empty title is refused. With reduced motion turned on, nothing animates.

### Phase 7. Check and explain

Do steps 1 to 5 on the live site, in a private window with a new account. Do steps 6 and 7 on the laptop.

1. Sign up, sign out and sign back in, with no bot challenge.
2. Deal a deck, then reveal, swap, save and finish a card.
3. Open the journal and see the stamp.
4. Try the first account's deck address from a second account.
5. Use the app with a keyboard only, then at 375px wide.
6. Run `npm test`, `npm run lint` and `npm run build`.
7. Fill in every "fill in" line in the README and ARCHITECTURE. Check that the README says accounts are deleted on request, lost passwords cannot be reset, and cards are in English only. Push by minute 115.

## After the 2 hours

These do not change the repository.

* Turn on private contributions on the GitHub profile (optional bonus).
* Record the 5-minute video in Cess's own voice, on camera if possible. Use a new account, so that it has a full day's Gemini decks.
* Submit the repository, the live address and the video link.
* Use the live app every day until the interview, so that Supabase does not pause it.
* Score test answers 7 to 12, and keep the notes for the interview.

## How the Elephant-Goldfish Model is used

| Step | Where it shows |
|---|---|
| Brainstorm, draft and review the design with fresh agents | These documents |
| Build one phase at a time from the documents | Phases 1 to 6 |
| One fresh security review | After phase 2 |
| Compare the documents with the code | Interview preparation, without committing |

*Drafted with EGM, the [Elephant-Goldfish Model](https://github.com/google/elephant-goldfish-model)*
