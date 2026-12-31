# Sidequest: product requirements

This document owns what Sidequest does and why. [DESIGN.md](DESIGN.md) owns screens and wording.

## Overview

Sidequest is a web app that turns "I want more of a life outside work" into one small thing to do. A person writes what they want more of, says how much time they have, and gets a deck of five quest cards. They save the ones they like. When they do one, they can write a memory, and they get a passport stamp.

Sidequest is Cess's submission for the Casper Studios take-home. One person builds it in 2 hours, timed from the first Git commit.

## The problem

Cess is a founder and product person who has spent years being deliberate about work. In Cess's words: "I've become very good at being intentional about my career, but I also want to be intentional about actually living."

The first user besides Cess is a busy friend with a demanding career. We assume this friend has short, irregular free time and no energy left to plan. Cess has not checked this with the friend yet.

The usual tools can make this worse. A to-do app can turn free time into more tasks, and a habit app can add a streak to lose.

## Principle

**Don't gamify productivity. Gamify curiosity.**

A good quest is an ordinary place plus one thing to find out. "Go to the park" is a chore. "Name three birds at the park" is a sidequest.

An unfinished quest never has a visible cost. Sidequest does not show an overdue label, a count of unfinished quests, or a reminder to catch up.

## Words we use

| Word | Meaning |
|---|---|
| Today | The page where a signed-in person asks for a deck |
| Quest | One thing to do |
| Card | How a quest looks in the app |
| Deck | Five cards dealt together, one of each type |
| Prepared card | A card with fixed text that Cess approved, used when Gemini fails, and for a swap when Gemini wrote no spare |
| Spare | A second card Gemini writes for the same answer. A swap gives it |
| Someday list | Quests a person has saved and not done |
| Memory | An optional note about a finished quest |
| Stamp | The passport stamp a finished quest earns |
| Journal | Finished quests, with their memories and stamps |

## Goals, in build order

If time runs out, cut from the bottom, with the exceptions in the [implementation plan](IMPLEMENTATION-PLAN.md): Gemini has a fixed cut-off, and the two-minute quest and Swap go first if phase 2 is late.

1. A person can sign up, sign in and sign out on the live site.
2. A person can get a deck of prepared cards, then reveal, swap and save them.
3. A person can finish a quest, add a memory, and see the stamp in the journal.
4. A visitor can tell within 10 seconds who made Sidequest and why.
5. Gemini writes the deck from the person's answer. Prepared cards cover any failure.
6. A person can edit a saved quest.
7. Cards flip, and stamps press down when earned.

## Not in this version

* Streaks, points and leaderboards. These go against the principle and will not be added later.
* Sharing and social features
* Location, maps, search and named venues
* Photo uploads, reminders and profiles
* Social sign-in
* An interactive world map, generated images and native mobile apps
* "My life in seasons" and "A year well lived"

## User stories

These are the requirements.

### S1. Make an account

* **Given** a visitor, **when** they enter an email and password, **then** they are signed in and see Cess's letter without waiting for an email.
* **Given** a signed-in person, **when** they sign out and sign back in, **then** their quests are still there.
* **Given** an email that already has an account, **when** someone signs up with it, **then** the page tells them to sign in instead.

### S2. Get a deck

* **Given** a signed-in person, **when** they write an answer of 3 to 200 characters and pick an hour, an afternoon or a day, **then** five face-down cards appear, one of each type.
* **Given** they picked an hour, **then** every card except Expedition takes 60 minutes or less. Expedition is for another day, and its first step can be done now.
* **Given** Gemini is slow, down or returns something unusable, **then** they get prepared cards and a line that says so.
* **Given** an answer that suggests the person may be in distress, **then** they see a short, kind message and no cards.
* **Given** they have had 10 Gemini decks today, or everyone together has had 200, **then** they still get prepared cards and a line that says why.

### S3. Choose

* **Given** a face-down card, **when** they select it, **then** it turns over and stays that way after a refresh.
* **Given** a revealed card, **when** they swap it, **then** another card of the same type replaces it, which still answers what they wrote and fits their time. If Gemini wrote no spare, it is a prepared card. Each card can be swapped once. If no card fits, there is no swap.
* **Given** a revealed card, **when** they save it, **then** it appears on the someday list.

### S4. Edit or let go

* **Given** a saved quest, **when** they edit its title or instructions, **then** the list shows the new text.
* **Given** a saved quest, **when** they let it go, **then** it leaves the list. The app does not ask why.

### S5. Do it and remember it

* **Given** a saved quest, **when** they mark it done, **then** they can write a memory of up to 500 characters or skip it, and either way they get a stamp.
* **Given** a finished quest, **when** they open the journal, **then** they see its stamp, date and memory.
* **Given** someone with two minutes, **when** they open Today, **then** they can do one prepared two-minute quest straight away. They can do it again another time.

### S6. Meet Cess

* **Given** a visitor who has not signed in, **when** they open the site, **then** they see what Sidequest does, Cess's first name, one quote and three real entries from Cess's life. They can turn over five sample cards, but not deal their own.
* **Given** someone who has just made an account, **when** they get in, **then** they read a letter from Cess about why Sidequest exists, and can skip it.

## What makes a card good

Cess approved these checks. A card passes only if every answer is yes.

1. Can someone picture exactly what they will be doing?
2. Does it contain one specific thing to notice, guess, choose or find out?
3. Can it be finished in one outing or one sitting?
4. Is the first step possible tonight, in about two minutes?
5. Is it free of self-improvement language, repeated habits and guilt?
6. Is it safe and legal for an adult who does it as written?

[AI-SPEC.md](AI-SPEC.md) explains how we test cards against them.

## Success measures

These targets are guesses. Nothing has been measured yet.

| Measure | Target |
|---|---|
| A stranger can sign up, sign out and sign back in on the live site | Every time |
| Time from Today to a finished quest, using the two-minute quest | Under 5 minutes |
| Sample cards that pass all six checks | At least 8 in 10 |
| Decks where at least one card is currently saved or done | At least half |

We can count saved and finished quests in the database. We never show those counts to the person as a score.

## Alternatives considered

* **A chatbot that suggests activities.** Rejected: a chat reply is a list to read, and it gives the person nothing to turn over, save or come back to.
* **Prepared cards only, without AI.** Rejected: the cards could not answer what the person wrote. They remain as the backup.
* **Real places, using maps or search.** Rejected: it adds a second service to a 2-hour build, and a wrong opening time would ruin a quest.
* **Three cards instead of five.** Rejected: five gives one of each type. Dealing them face down keeps people from comparing all five at once.

## Risks

| Risk | What we do |
|---|---|
| It becomes a to-do list with nicer names | The "no visible cost" rule above, checked on every screen |
| It looks like any self-improvement app | Goal 4. The first screen shows Cess's name, words and own quests. Signed-in pages do not mention Cess, which we accept for this version |
| The friend's real obstacle is something else | Cess asks the friend, and changes the time question if it solves the wrong problem |
| Work goes past 2 hours | Build order, with the cuts described under Goals |
| Someone under 18 signs up | Sign-up doesn't ask for an age. Accepted for this version |

*Drafted with EGM, the [Elephant-Goldfish Model](https://github.com/google/elephant-goldfish-model)*
