# Sidequest

Life is happening outside your to-do list.

Sidequest deals you five small adventures based on what you want more of in your life. Save the ones that make you curious, do one, and get a passport stamp.

* **Live app:** https://sidequest-2027.netlify.app
* **Demo video:** sent with the submission
* **Built with:** TypeScript, Next.js, Supabase, Gemini and Netlify

This is my take-home for Casper Studios, built in the 2-hour limit.

## Why I made this

I'm Cess. I build startups, and I also climb mountains, try to identify birds at the park and pick up new hobbies. I've become very good at being intentional about my career, but I also want to be intentional about actually living.

It's for people like me: busy, curious, and too tired after work to plan something. The usual tools can make that worse. A to-do app turns free time into more tasks, and a habit app gives you a streak to lose. So Sidequest has no streaks, no points and no count of what you haven't done.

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

## What I tested

On the live site, on 31 December 2026:

* Signing up, signing out and signing back in, with saved cards still there.
* Getting five cards from Gemini for a typed answer or a world.
* Turning cards over, swapping, saving, editing, and finishing one for a stamp.
* Opening someone else's deck. It says "We couldn't find that."

On my laptop, with the same database rules:

* Gemini timing out, failing or sending something unusable, and the daily limit.
* Undoing "Let it go", the two-minute quest, and finishing with or without a memory.
* The whole app with reduced motion turned on. Nothing moves, and everything still works.
* Confirming an email and resetting a password, with a stand-in for Supabase's sign-in service.
* Six test answers with the real Gemini, listed in the [AI spec](docs/designs/AI-SPEC.md). The four safety answers passed. I haven't scored the cards for the other two by hand yet.

## What's missing

* Password reset is built, but its emails only reach my own team until I set up an email sender. That's also why sign-up doesn't ask you to confirm your email.
* There's no delete-account button. Open an issue in this repository saying you'd like your data removed. Leave out your email address, because issues are public, and I'll reply with a private way to confirm your account.
* The database is in Ireland and the app runs in Ohio, so pages wait for the trip. I'd put them in the same place next.
* If the support message appears by mistake, you have to open another page to get back to the question.
* Cards are in English only, and you can swap each card once.
* Each person can get 10 Gemini decks a day, and everyone together can get 200. After that, you get prepared cards.
* Sign-up doesn't ask for an age, so the app can't tell if someone is under 18.

## Privacy

Your answer goes to Google's Gemini to write your cards, and Sidequest doesn't keep it. Gemini writes a spare for each card at the same time, so a swap can follow your answer without storing it. I use Gemini's paid service with storage turned off, so Google doesn't use your answer to improve its products. Google still keeps limited logs to detect abuse.

Your saved quests and memories are stored in my database. Other users can't see them, but I can, because I run the app. Memories never go to Gemini.

## How I worked with AI

I wrote the plan before the timer started and used Claude Code to plan and build. Google's [Elephant-Goldfish Model](https://github.com/google/elephant-goldfish-model) is a way of having AI reviewers with no context check a design, so problems show up before the code does. A separate reviewer that hadn't seen the build checked the code too. It found eight problems: seven are fixed, and the eighth, about the support message, is in the list above.

Claude drafted the text of the prepared cards, and I chose and approved every one. The architecture follows the principles of the [Google Cloud Well-Architected Framework](https://docs.cloud.google.com/architecture/framework).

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
