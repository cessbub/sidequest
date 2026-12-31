# Sidequest

Life is happening outside your to-do list.

Sidequest deals you five small adventures based on what you want more of in your life. Save the ones that make you curious, do one, and get a passport stamp.

I'm Cess. I've become very good at being intentional about my career, but I also want to be intentional about actually living. So I built this.

* **Live app:** fill in
* **Demo video:** sent with the submission
* **Built with:** TypeScript, Next.js, Supabase, Gemini and Netlify

## What works

Fill in from the live checks in phase 7. List only what was tested on the live site, and include the scores for Gemini's test answers.

## What is incomplete

Fill in at the end of the build. These limits are already known:

* There is no password reset, because the app doesn't verify email addresses.
* There is no delete-account button. Open an issue in this repository saying you'd like your data removed. Leave out your email address, because issues are public, and I'll reply with a private way to confirm your account.
* Swapped cards come from a small set I approved, so they aren't written for your answer.
* Cards are written in English only.
* Each person can get 10 Gemini decks a day, and everyone together can get 200. After that, cards come from the prepared set.
* Sign-up doesn't ask for an age, so the app can't tell if someone is under 18.

## Privacy

Your answer goes to Google's Gemini to write your cards, and Sidequest doesn't keep it. I use Gemini's paid service with storage turned off, so Google doesn't use your answer to improve its products. Google still keeps limited logs to detect abuse.

Your saved quests and memories are stored in my database. Other users can't see them, but I can, because I run the app. Memories never go to Gemini.

## Run it yourself

You need Node 22 or later, a Supabase project and a Gemini API key.

### Set up Supabase and Gemini

1. In Supabase, open the SQL editor and run `supabase/migrations/0001_init.sql`.
2. In the email sign-in settings, turn off Confirm Email. Check that CAPTCHA is off.
3. Copy the project URL, publishable key and secret key from the project's API settings.
4. Create a Gemini key in Google AI Studio. Turn on billing and set a spending cap, because the free service may use what people type.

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
2. Import the repository. Set the build command to `npm run build` and the publish folder to `.next`.
3. Add the four variables named in `.env.example` with your own values, and mark `SUPABASE_SECRET_KEY` and `GEMINI_API_KEY` as secret. Set `NODE_VERSION` to 24.
4. Set the project's visibility to public.
5. Push to `main` to deploy. Let Netlify build the site, because local Netlify builds can fail on `proxy.ts`.
6. Open the live address in a private window and check that you can sign up.

## How it was built

I used Claude Code for planning and coding, and Google's [Elephant-Goldfish Model](https://github.com/google/elephant-goldfish-model) to have fresh AI reviewers check the design. Claude drafted the text of the prepared cards, and I chose and approved every one. The architecture follows the principles of the [Google Cloud Well-Architected Framework](https://docs.cloud.google.com/architecture/framework).

| Document | What it covers |
|---|---|
| [PRD](docs/designs/PRD.md) | What it does and why |
| [Design](docs/designs/DESIGN.md) | Screens, wording and brand |
| [Architecture](docs/designs/ARCHITECTURE.md) | Parts, data and security |
| [AI spec](docs/designs/AI-SPEC.md) | How Gemini is used and tested |
| [Implementation plan](docs/designs/IMPLEMENTATION-PLAN.md) | How the 2-hour build was planned |
