# Sidequest: architecture

This document owns the system's parts, stored data, server actions, security and the Well-Architected assessment. [AI-SPEC.md](AI-SPEC.md) owns everything about the Gemini call. [PRD.md](PRD.md) owns the product rules.

It describes the design in words.

## Overview

One Next.js app does everything. It runs on Netlify, keeps accounts and data in Supabase, and calls Gemini from the server.

```text
Browser
  |  pages and server actions
  v
Next.js on Netlify --- sign-in, reads, writes ----> Supabase (Auth and Postgres)
  |
  +---- two requests per deck, 20-second limit ---> Gemini API
```

| Part | Job |
|---|---|
| Pages | Read the signed-in person's data and show it |
| Server actions | Check the person, check the input, change data |
| `proxy.ts` | Runs before each page and renews the sign-in session, which lasts an hour at a time. Also sends signed-in people from Welcome, Sign up and Sign in to Today, so those pages can be ready-made |
| Session check | One shared function. Confirms who is signed in, and sends everyone else to Sign in |
| Deck builder | Decides between Gemini and prepared cards. Returns a deck or the support message |
| Prepared cards | A file in the code with 10 cards and the two-minute quest |
| Supabase | Accounts, sessions and two tables |

The browser never talks to Gemini.

## Stored data

There are two tables. Both record which person owns each row.

### `decks`: one row per deck

| Field | Holds |
|---|---|
| `id`, `owner_id`, `created_at` | Identity and time |
| `time_minutes` | 60 for an hour, 240 for an afternoon, 480 for a day |
| `result` | `none` until cards are saved, then `gemini` or `prepared` |
| `reason` | Why every card is prepared: `failed`, `person_limit` or `app_limit`. Empty if Gemini wrote at least one card or is turned off |
| `used_gemini` | Whether this deck counts toward the daily limits |
| `model`, `duration_ms`, `input_tokens`, `output_tokens` | What the Gemini call used |

The person's answer is never stored. It exists only while their cards are being written.

### `quests`: one row per card

| Field | Holds |
|---|---|
| `id`, `owner_id`, `created_at` | Identity and time |
| `deck_id` | The deck it came from. Empty for the two-minute quest |
| `type` | `seed`, `expedition`, `rediscovery`, `connection` or `wildcard`. One of each per deck |
| `title`, `instructions`, `minutes`, `cost`, `first_step` | The card's text |
| `source` | `gemini` or `prepared` |
| `state` | `face_down`, `revealed`, `saved` or `done` |
| `swapped` | Whether the one swap has been used |
| `spare` | The second card Gemini wrote for the same answer, used by a swap. Empty if there is none |
| `memory`, `done_at` | Filled when the quest is finished. Memory can be empty |

A stamp is drawn from `type` and `done_at`, so it needs no table.

Deleting an account deletes its rows. This version has no delete button, so Cess does it in Supabase on request.

### How a quest changes state

```text
face_down -> revealed -> saved -> done
                ^          |
                +- let go -+
```

A swap uses the spare, or a prepared card if there is no spare. It replaces the title, instructions, minutes, cost, first step and `source` in the same row, and keeps it `revealed`. The two-minute quest is a Seed, is created as `done`, and can be done more than once. Any other change is refused.

## Server actions

These are the app's only write paths. All of them first confirm who is signed in, except the ones people use while signed out: `signUp`, `signIn`, `signOut`, `resendConfirmation` and `requestReset`.

* **Every action returns the same shape:** success, or one message from [DESIGN.md](DESIGN.md) to show in place. After success, `signUp` opens Cess's letter, `signIn` and `dealDeck` open the next page, the two finish actions open the Journal, `signOut` opens Welcome, and the rest refresh the current page.
* **Each change to a quest is one update that includes the state it expects.** If no row changes, the action counts as "not found". This stops a double press from erasing a memory.
* **An id in the wrong format also counts as "not found".**
* **Buttons are disabled while an action runs.**

| Action | Takes | Checks | Does |
|---|---|---|---|
| `signUp` | email, password | Valid email, 8 or more characters | Creates the account. Signs in, or sends a confirmation email if Confirm Email is on |
| `resendConfirmation` | email | Valid email | Sends the confirmation email again |
| `requestReset` | email | Valid email | Sends a reset link if the account exists. Never says whether it does |
| `resetPassword` | password | Signed in, by the link in the email. 8 to 72 characters | Changes the password and signs out every other device |
| `signIn` | email, password | Supabase checks them | Signs in |
| `signOut` | nothing | none | Signs out and returns to Welcome |
| `dealDeck` | answer, time | 3 to 200 characters after trimming; time is 60, 240 or 480 | Runs the deck builder. Opens the deck or shows the support message |
| `revealCard` | quest id | Yours, `face_down` | Sets `revealed` |
| `swapCard` | quest id | Yours, `revealed`, not swapped, a spare or a fitting prepared card exists | Replaces the text and sets `swapped` |
| `saveCard` | quest id | Yours, `revealed` | Sets `saved` |
| `editQuest` | quest id, title, instructions | Yours, `saved`; 1 to 60 and 1 to 240 characters | Updates the text |
| `letGo` | quest id | Yours, `saved` | Sets `revealed` |
| `finishQuest` | quest id, optional memory | Yours, `saved`; up to 500 characters | Sets `done`, the date and the memory |
| `finishTwoMinuteQuest` | optional memory | Up to 500 characters | Creates a `done` quest |

"Yours" failing and "not found" give the same message, so nobody can learn that another person's quest exists.

## How a deck is built

1. Check the answer against the phrase list in [AI-SPEC.md](AI-SPEC.md). On a match, show the support message and stop. Nothing is recorded.
2. If there is no Gemini key, record a deck with `used_gemini` off and go to step 6.
3. Record a deck with `used_gemini` on, then count today's decks with it on, for this person and for everyone. Today starts at midnight UTC. If this person has more than 10, or everyone has more than 200, turn it off, set the reason and go to step 6. The personal limit is reported first.
4. Call Gemini twice at the same moment, for the cards and for their spares. [AI-SPEC.md](AI-SPEC.md) owns the time limit and the checks.
5. If Gemini says the person needs support, show the support message and stop. The deck keeps the result `none`, which does not say why.
6. For each type, deal the first usable card Gemini wrote and keep the second as its spare. Fill a type that has none with a prepared card.
7. Save five quests, then set the result. It is `gemini` if at least one card came from Gemini, and `prepared` otherwise. If Gemini was called and no card was usable, set the reason to `failed`.

Recording before counting stops two quick requests from both slipping under a limit. Two requests at exactly the limit may both be refused, which we accept.

Someone who opens a deck with the result `none` sees "not found". The "Back to your last cards" link uses the newest deck whose result is not `none`, and is hidden if there isn't one.

**Choosing a prepared card.** Take the cards of that type that fit the time and pick one at random. A swap without a spare works the same way, and never offers the card it replaces. If someone saved a prepared card, edited it and let it go, a swap may offer the original again, which we accept. A card fits if its minutes are no more than the chosen time, and Expedition always fits. Every other type has a prepared card of 60 minutes or less, so a deck can always be filled.

**Order.** A deck always shows Seed, Expedition, Rediscovery, Connection, Wildcard. The someday list shows the most recently dealt quests first, and the journal shows the most recently finished first.

## Security and privacy

* **Row-level security is on for both tables,** and the migration sets access for each role instead of relying on defaults:

  | Who | Decks | Quests |
  |---|---|---|
  | Signed-out visitor | Nothing | Nothing |
  | Signed-in person | Read their own | Read their own. Change only the card text, minutes, cost, source, state, swap, memory and finish date |
  | The server, with the secret key | Read, create, update | Read, create |

* **The secret key is used only to create rows, update decks and count for the limits.** Its Supabase client carries no session, because a request that carries one runs under that person's rules. Everything else uses the person's own session, so a mistake in our code still meets the database rule.
* **The database limits text length, minutes, type and state,** so nobody can fill the shared storage by writing to it directly. Minutes run from 2 to 480.
* **Identity comes from `getClaims()`,** which checks the session's signature. Supabase warns against trusting `getSession()` on the server.
* **Secrets stay on the server.** The Gemini key and the Supabase secret key are never in a variable that starts with `NEXT_PUBLIC_`.
* **Text from people and from Gemini is shown as plain text,** never as HTML.
* **Logs never contain an answer, a memory or an email address.**

A signed-in person could change their own quests by calling Supabase directly, for example to give themselves a stamp. This harms nobody else, so we accept it.

## Settings

| Variable | Where it is used |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser and server |
| `SUPABASE_SECRET_KEY` | Server only |
| `GEMINI_API_KEY` | Server only |

| Service | Setting |
|---|---|
| Supabase | The live project is in Ireland (`eu-west-1`). US East (Ohio), next to Netlify's default server region, would be faster, but a project's region can't be changed later. Site URL set to the live address. CAPTCHA off. Confirm Email works on or off: see "Email" below |
| Netlify | Project visibility set to public. Runtime set to Next.js: without it, Netlify publishes the raw build files and every page is "not found". Build command `npm run build`, publish folder `.next`, `NODE_VERSION` set to 24. The two server-only keys marked as secret |
| Gemini | Billing on, with a positive balance if the account is prepaid. Project spending cap set |

Node 22 or later is required by the Gemini library.

Netlify gives server code 60 seconds, which leaves room for the 20-second Gemini limit. On the free plan, server code runs in Ohio and the region cannot be changed.

### Email

Confirmation and reset links lead to `/auth/confirm`, which signs the person in and sends them on. It accepts both kinds of link Supabase can send: a code, which only works in the browser that asked, and a token, which works in any browser but needs our own email templates.

Supabase's built-in sender is for testing. It only delivers to members of the project's team, and sends two messages an hour. Our own sender (custom SMTP) has to be set up before Confirm Email is turned on, or nobody else could finish signing up.

### Deploying

Netlify builds the live site each time `main` is pushed to GitHub. Each successful live deploy uses 15 of the free plan's 300 monthly credits. A failed one is free. If the credits run out, Netlify pauses every site on the account. We push at the end of each phase in the [implementation plan](IMPLEMENTATION-PLAN.md), and twice in phase 1.

Netlify's Next.js adapter has [open bug reports](https://github.com/opennextjs/opennextjs-netlify/issues/3575) of `proxy.ts` failing to build. One person reports it passing on Linux. It works on Netlify's own servers: our first full deploy, on 31 December 2026, built it without changes. We never build for Netlify from a laptop.

If that deploy fails on `proxy.ts`:

1. Rename it to `middleware.ts`, rename its function to `middleware`, and push again. Next.js 16 still accepts the old name.
2. If that fails too, delete the file. The session check still protects every private page, but people must sign in again after about an hour. List that as a known limit.

## Well-Architected assessment

The Google Cloud Well-Architected Framework has six pillars. Its overview says it also covers multi-cloud deployments, so we use its principles on Netlify and Supabase. Its pages are at [cloud.google.com](https://docs.cloud.google.com/architecture/framework). The AI and ML view is in [AI-SPEC.md](AI-SPEC.md).

| Pillar | What we do | What we skip, and why |
|---|---|---|
| Operational excellence | Deploy from Git, so any version can be restored. Record the result of every deck | Alerts and on-call. One person runs this for a few weeks |
| Security, privacy and compliance | Security by design: the database enforces ownership. Least privilege: only the server can create rows | Penetration testing and formal compliance. Neither fits a 2-hour build |
| Reliability | Graceful degradation: Gemini can fail and people still get cards | Backup regions. They add cost and setup, so if Supabase or Netlify is down, the app is down |
| Cost optimization | Daily limits, a spending cap, and free tiers for hosting and data | Automated cost reports. The spending cap is enough at this size |
| Performance optimization | Cards and spares are written at the same moment, with a time limit. Public pages are ready-made, so they don't wait for the server. Prepared cards need no network | Caching, because we expect few repeated answers |
| Sustainability | Two short requests per deck, no image generation, services that scale to zero | Choosing a region by carbon. The free plan has one region |

The framework's core principles also shape the design. "Simplify your design and use fully managed services" is why there is one app and no servers to run. "Use a stateless architecture" is why all state lives in Supabase. "Decouple your architecture" is why the deck builder is separate from the pages, so Gemini can be replaced in one place.

## Alternatives considered

* **Everything on Google Cloud, with Cloud Run, Firebase and Firestore.** Rejected: it would match the framework most closely, but it has more services to set up and connect than Supabase and Netlify do.
* **Hosting on Vercel.** Rejected: Cess's other projects already run on Netlify, so there was no new account or hosting to set up. The cost of this choice is the `proxy.ts` risk above, because Vercel makes Next.js and supports new versions first.
* **A separate backend service.** Rejected: a second thing to deploy adds nothing for one app with 14 actions.
* **Counting limits in memory.** Rejected: Netlify can run several copies of the app, and each would keep its own count.
* **Separate tables for memories and stamps.** Rejected: each finished quest has at most one of each, so separate tables would add work and no new information.

## Risks and limits

| Risk | What we do |
|---|---|
| Supabase pauses a free project after about 7 days of low activity | Use the app every day until the interview, and watch for Supabase's warning email |
| Netlify credits run out and the site is paused | One push per phase, two in phase 1, and at least 60 credits left for the review period |
| `proxy.ts` fails on Netlify after an upgrade | It works today. Two fallbacks are above |
| The database is in Ireland and the app runs in Ohio by default | Each page waits for the trip across the Atlantic. Accepted for this version |
| Someone creates many accounts | The app-wide limit holds. Real people may then get prepared cards that day |
| Supabase's built-in email only reaches the project's own team, two messages an hour | Confirm Email stays off, and resets reach nobody else, until our own email sender is set up |
| The phrase list misses someone in distress | Gemini makes a second check, but only when it is called and answers. Past a limit, or when it fails, the phrase list is the only check |
| An hour-long deck of prepared cards repeats itself | Only one prepared Connection and one Wildcard card fit an hour. Accepted for this version |
| Netlify's free plan keeps logs for 24 hours | The `decks` row keeps the result, reason and timing |

*Drafted with EGM, the [Elephant-Goldfish Model](https://github.com/google/elephant-goldfish-model)*
