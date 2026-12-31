# sidequest. ✧

Life beyond your career.

An AI-powered adventure journal for curious people who want to experience more of life, one little sidequest at a time.

* **Live app:** https://sidequest-2027.netlify.app
* **Built with:** TypeScript, Next.js, Supabase, Gemini and Netlify

Sidequest helps people discover, plan, and remember meaningful experiences outside of work.

Instead of asking, "What do I need to accomplish today?", it asks:

Who do you want to become, and what's one little adventure that could bring you closer?

Tell the Questmaker what you're curious about, and receive a personalized collection of actionable quests that fit your interests, time, budget, and energy.

## Why I made this

Hi, I'm Cess, a Computer Science graduate, startup founder, and a self-proclaimed sidequest-maxxing girly. If you follow me on social media, you probably already know me for my little adventures.

Some days I'm building products. Other days I'm climbing mountains, trying to identify birds at Ninoy Aquino Parks and Wildlife Center, discovering new food, exploring hobbies, or spending time with the people I love.

I've climbed Mt. Mariglem, Mt. Batulao, and Mt. Kapipiglatan. I'm curious about golf, Spanish, museums, swimming, and countless other things I haven't yet experienced.

I've spent years being intentional about my career. I want to be just as intentional about living.

I created Sidequest to help people turn vague aspirations into tangible experiences, without making their personal lives feel like another productivity project.

From one sidequest-maxxing girly to another,
Cess ♡

## Try it in three minutes

1. On the welcome page, turn over a few sample cards.
2. Sign up with any email. You don't need to confirm it. You'll get a letter from me first.
3. Pick a world, such as Friends, or type your own answer. Then press **Deal my cards**.
4. Turn over a card. If you don't like it, swap it. The new one still answers what you asked for.
5. Save one, open your Someday list, press **I did it**, and write down what you want to remember.
6. Your stamp is in the Journal.

Short on time? "Got two minutes?" on the Today page is the quickest way to a stamp.

## Decisions I'd like to talk about

* **Your answer is never stored.** That made swapping hard, because a swap should still fit what you asked for. So Gemini writes a spare for every card when it deals, and a swap uses the spare.
* **The cards and the spares are written at the same moment.** One request for all ten took 5 to 8.5 seconds in my tests. Two requests side by side took 3.3 to 4.9.
* **Gemini can fail and you still get cards.** I approved 10 prepared cards that fill in when it's slow, down or writes something unusable, and the page says so.
* **The database decides who sees what.** Row-level security limits people to their own cards, so a mistake in my code still can't show you someone else's.
* **Some answers shouldn't get a card.** If what you type suggests you may be having a hard time, you get a short message and somewhere to find help.
* **What I left out:** sharing, maps, reminders, photos and social sign-in. I wanted one loop that works from start to finish.

## Where to look in the code

| File | What it does |
|---|---|
| [`app/actions/quests.ts`](app/actions/quests.ts) | Every change to a deck or a card, from dealing to finishing |
| [`lib/deck.ts`](lib/deck.ts) and [`lib/deck.test.ts`](lib/deck.test.ts) | The rules about cards, and their tests |
| [`lib/gemini.ts`](lib/gemini.ts) | The instructions, the two requests and what happens when they fail |
| [`supabase/migrations`](supabase/migrations) | The tables and who can read or change them |
| [`components/deck.tsx`](components/deck.tsx) | The hand of cards you turn over |

## How I worked with AI

Google's [Elephant-Goldfish Model](https://github.com/google/elephant-goldfish-model) is a way of having AI reviewers with no context check a design, so problems show up before the code does. A separate reviewer that hadn't seen the build checked the code too. It found eight problems: seven are fixed, and the eighth, about the support message, is in the list above.

The architecture follows the principles of the [Google Cloud Well-Architected Framework](https://docs.cloud.google.com/architecture/framework).

| Document | What it covers |
|---|---|
| [PRD](docs/designs/PRD.md) | What it does and why |
| [Design](docs/designs/DESIGN.md) | Screens, wording and brand |
| [Architecture](docs/designs/ARCHITECTURE.md) | Parts, data and security |
| [AI spec](docs/designs/AI-SPEC.md) | How Gemini is used and tested |
| [Implementation plan](docs/designs/IMPLEMENTATION-PLAN.md) | How the 2-hour build was planned |

## Run it yourself

You need Node 22 or later, a Supabase project and a Gemini API key.

### Set up Supabase and Gemini

1. In Supabase, open the SQL editor and run the two files in `supabase/migrations` in order.
2. In the sign-in settings, check that CAPTCHA is off. Turn off Confirm Email, unless you have set up custom SMTP: Supabase's own sender only reaches your team.
3. In URL Configuration, set the Site URL to your live address.
4. Copy the project URL, publishable key and secret key from the project's API settings.
5. Create a Gemini key in Google AI Studio. Turn on billing and set a spending cap, because the free service may use what people type.

### Run it on your computer

1. Install the packages:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the four values.
3. Start the app at `http://localhost:3000`:

   ```bash
   npm run dev
   ```

4. Run the tests:

   ```bash
   npm test
   ```

Without a Gemini key, the app deals prepared cards.

### Deploy to Netlify

1. Put the Supabase project in US East (Ohio), close to where Netlify runs the app by default.
2. Import the repository. Set the runtime to Next.js, the build command to `npm run build` and the publish folder to `.next`.
3. Add the four variables named in `.env.example` with your own values, and mark `SUPABASE_SECRET_KEY` and `GEMINI_API_KEY` as secret. Set `NODE_VERSION` to 24.
4. Set the project's visibility to public.
5. Push to `main` to deploy. Let Netlify build the site, because local Netlify builds can fail on `proxy.ts`.
6. Open the live address in a private window and check that you can sign up.
