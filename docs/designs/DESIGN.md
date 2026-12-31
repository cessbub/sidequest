# Sidequest: design

This document owns screens, wording and brand. [PRD.md](PRD.md) owns the rules behind them. [ARCHITECTURE.md](ARCHITECTURE.md) owns what gets stored.

## How it should feel

Sidequest is a field guide you'd keep in a backpack. It should feel like paper, stamps and cards. It should not look like a dashboard, so there are no charts, progress bars or number tiles.

## The main path

```text
Welcome -> Sign up -> Letter -> Today -> Deck -> Someday list -> Finish -> Journal
                       ^                                            |
                       +--------------------------------------------+
```

Signed-in pages share a menu with the wordmark, Today, Someday list, Journal and Sign out. On a phone, the three page links sit in a bar at the bottom of the screen, where a thumb can reach them.

* Signing up leads to Cess's letter, then Today. Signing in leads to Today. So does opening `/` while signed in.
* Opening a private page while signed out leads to Sign in.
* The two-minute quest goes straight from Today to the Journal.
* The support message appears on Today, in place of the form.

## Screens

### Welcome (`/`)

This page says what Sidequest does, lets people play with it, and introduces Cess.

* Heading: **Life is happening outside your to-do list.**
* Under it: "Sidequest deals you five small adventures based on what you want more of in your life."
* Main button: **Start your first sidequest**. At the top right: **Sign in**.
* A hand of five face-down sample cards, one of each type: "Tap a card to discover your next experience." A card flips and shows its quest below. These are the prepared cards from AI-SPEC, so nothing is dealt or saved.
* Quote, signed "Cess": "I've become very good at being intentional about my career, but I also want to be intentional about actually living."
* Three entries from Cess's own life. Each shows a card type's character, the text, and the word Done or Someday. They have no date or memory:
  * Done, Seed character: "Tried to name the birds at Ninoy Aquino Parks and Wildlife Center"
  * Done, Compass character: "Climbed Mt. Kapigpiglatan"
  * Someday, Lightning bolt character: "Learn golf"

### Cess's letter (`/hello`)

People see this once, right after they make an account.

* A letter in Cess's own words, on lined paper taped into a journal. The text is in `app/hello/page.tsx`. Do not change it without asking Cess.
* Beside it, a scrapbook: Polaroids of mountains, a bird, a sketchbook and friends, and three passport stamps. It uses illustrations. A photo of Cess goes in only if Cess gives one, and never a made-up likeness.
* Buttons that stay in view while reading: **Let's go on a sidequest** and **Skip for now**. Both lead to Today.

### Sign up and sign in (`/sign-up`, `/sign-in`)

* Both pages ask for an email and a password. Someone who is already signed in goes to Today.
* Beside the form, or below it on a phone, the five characters sit around a campfire under a lilac sky with twinkling stars, and a line from Cess's letter: "Life is more than your main quest."
* The password box has a **Show** button that turns into **Hide**. Under a new password: "At least 8 characters".
* Buttons: **Sign up** and **Sign in**. Links between them: "Already have an account? Sign in" and "New here? Sign up". Sign in also has "Forgot your password?".
* If Supabase's Confirm Email is on, the form is replaced by **Check your email**: "Open the link we sent to finish setting up your account. It went to [email]. If it isn't there in a few minutes, look in your spam folder." Buttons: **Send it again** and **Use a different email**. Signing in before opening the link shows the same thing.
* The link in the email signs the person in and opens Cess's letter.

### Forgot and choose a new password (`/forgot-password`, `/reset-password`)

* Forgot your password? asks for an email: "Enter your email, and we'll send you a link to choose a new one." Button: **Send the link**.
* The answer is the same whether or not the email has an account: "If there's an account for this email, a link to choose a new password is on its way to [email]."
* The link opens **Choose a new password**, with one box and **Save new password**. Saving signs the person out everywhere else and opens Today.

### Today (`/today`)

* Question: **What do you want more of in your life?** One text box, 200 characters, with the hint "I want to..."
* Under the box, "Need an idea? Pick a world:" and the brand book's six worlds, each with its picture: Outdoors, Friends, Making, Learning, Play, Quiet.
* Pressing a world fills the box, so a world and **Deal my cards** are enough. It also shows four ideas for that world, and pressing an idea fills the box with it. A world never replaces words the person typed.
* Before a world is chosen, six mixed ideas are shown, starting with "Surprise me". The text for worlds and ideas is in `lib/worlds.ts`.
* **How long have you got?** Three buttons: an hour, an afternoon, a day. An hour is already chosen.
* Main button: **Deal my cards**
* If the person already has a deck with cards: a link beside the main button, **Back to your last cards**. It never says how many are left.
* Below it, one two-minute quest under the heading "Got two minutes?" with the button **I did it**.

### Deck (`/deck/[id]`)

* Heading: **A quest deck made for you**
* A hand of five face-down cards. On a wide screen they fan out in a row. On a phone they sit in rows of three and two.
* Before any card is turned over: "Tap a card to discover your next experience."
* A revealed card shows the brand book's art for its type. On a wide screen its title is printed under it.
* Turning a card over opens its quest below the hand, with its type, title, instructions, time, cost and first step, and the buttons **Save to the someday list** and **Swap this card, once**. Pressing another open card shows that quest instead. One quest is open at a time, so its text has room.
* The open card has an outline in the hand. After saving, a tick and "Saved" take the button's place, beside **See your someday list**.
* Under a deck with at least one Gemini card: "Written for you by Gemini". Every prepared card is marked "From our own collection". A deck whose result is `prepared` also shows the line that says why. If it has no reason, use the "Gemini is turned off" line.
* Link at the end: **Deal again**, which returns to Today.

### Someday list (`/someday`)

* Saved quests as cards, newest first, without a total or a saved date.
* Each card has **I did it**, **Edit** and **Let it go**. Editing shows **Save changes** and **Cancel**.
* **I did it** opens a box labelled "What do you want to remember about it?", with **Stamp it** and **Skip and stamp it**. Both lead to the Journal, with the new stamp first.

### Journal (`/journal`)

* Finished quests, newest first. Each shows its stamp, title, date and memory. A link, **Deal my cards**, leads back to Today, here and on the Someday list. Dates look like "31 Dec 2026", in the person's own time zone.
* It shows earned stamps only, never empty slots for stamps still to earn.

## What each action does

| Action | Where | What the person sees | Can it be undone? |
|---|---|---|---|
| Reveal | Deck | The card turns over | No |
| Swap | Deck, revealed and unsaved cards | Another card of the same type, which Gemini wrote for the same answer. If there isn't one, a prepared card | No |
| Save | Deck, revealed cards | A tick and "Saved", with a link to the Someday list | Yes, with Let it go |
| Edit | Someday list | Title and instructions become editable | Yes, by editing again |
| Let it go | Someday list | The card leaves the list, with a message: You let go of "[title]". | Yes, with **Undo** in that message |
| I did it | Someday list, Today | The memory box, then the stamp and "Stamped into your journal." | No |

Swap disappears after one use, and when there is no other card to give.

## Wording for every state

| State | Text |
|---|---|
| Dealing | "Shuffling..." |
| Gemini failed | "Gemini couldn't write your cards this time, so here are five from our own collection." |
| Gemini is turned off | "Here are five cards from our own collection." |
| Daily limit, one person | "You've reached today's limit of 10 Gemini decks, so here are five cards from our own collection." |
| Daily limit, everyone | "Sidequest has reached today's shared limit for Gemini decks, so here are five cards from our own collection." |
| Support message | "It sounds like things may be hard right now, and a deck of cards isn't enough help for that. If you might be in danger, please call your local emergency number now. You can find someone to talk to at findahelpline.com, or reach out to someone you trust." |
| Empty someday list | "Nothing here yet. Save any card that makes you curious." with a button to Today, **Deal my cards** |
| Empty journal | "Your first stamp could take two minutes." with a button to the two-minute quest on Today, **Got two minutes?** |
| A page is loading | Its menu and heading, with placeholder shapes below. A screen reader hears "Loading..." |
| Answer too short | "Please write a little more. Three characters is enough." |
| No time chosen | "Please pick how long you've got." |
| Email already has an account | "That email already has an account. Sign in instead." with a link to Sign in |
| Email not valid | "Please check the email address and try again." |
| Password too short | "Please use at least 8 characters for your password." |
| New password is the current one | "That's your current password. Please choose a new one." |
| Password too long | "Please use at most 72 characters for your password." |
| Too many emails sent | "We can't send another email just yet. Please wait a few minutes and try again." |
| Confirmation link is old or used | "That link has expired or was already used. Sign in, and we can send you a new one." |
| Confirmation link opened in another browser | "Please sign in to continue." |
| Reset link is old, used or opened in another browser | "That link didn't work. It can be used once, in the browser you asked from. You can get a new one here." |
| Wrong email or password | "That email and password don't match. Try again." |
| Deck or quest not found | "We couldn't find that." with a link to Today |
| Title or instructions left empty while editing | "A quest needs a title and instructions." |
| Anything else | "That didn't work. Please try again." |

Text boxes stop at their limit, so the person never sees a "too long" message. In the last fifth, the box says how many characters are left.

A message about one field appears under that field, and focus goes there. It clears when the person starts to fix it. A button that is working says so, such as "Saving...", and shows a spinner.

If the two-minute quest is left out, the empty journal says: "Finish a quest to earn your first stamp." It keeps the link to Today.

### Colour

| Name | Hex | Use |
|---|---|---|
| Paper | #FBF6E9 | Page background, card face |
| Forest | #17402F | Text, main button, Expedition cards |
| Sage | #A9C99A | Seed cards |
| Honey | #F7BC3F | Wildcard cards |
| Guava | #FF8E88 | Connection cards |
| Lilac | #C4AEF1 | Rediscovery cards |

An open quest sits on a pale version of its type's colour: pale sage #D3E4C8, pale honey #FCE0A0, pale guava #FFCBC3 or pale lilac #E6DCFA. An open Expedition sits on Forest.

Text on Forest is Paper. Text everywhere else is Forest, which has at least 5.2:1 contrast on the four light card colours. The app has one light theme.

### Type

* Headings and card titles: Fraunces, medium italic
* Body text, labels and buttons: DM Sans
* Cess's letter only: Caveat, a handwriting font, for the greeting, the signature and the captions
* Body text is never smaller than 16px.
* Letter spacing, from the brand book: headings -3%, smaller headings -2%, body and buttons -1.5%

### Card types

| Type | Meaning, as shown in the app | Character |
|---|---|---|
| Seed | A small, low-effort experience | Seed |
| Expedition | A bigger adventure for another day | Compass |
| Rediscovery | Something meaningful you've forgotten | Mirror |
| Connection | An experience with another person | Two friends |
| Wildcard | Something outside your comfort zone | Lightning bolt |

### Artwork

The app needs an icon, the wordmark, a card back, and a card front and character for each card type. Faint contour lines decorate the corner of a page.

A stamp is a perforated square in the card type's colour. It shows the type's character, the type's name and the date the quest was done. It never says something like "Mountain climbed", which would be untrue for most quests.

### Motion

* **Changing page:** the new page's menu and heading appear at once, and its content settles in.
* **Dealing:** the cards shuffle while Gemini writes, then land on the table one by one.
* **Turning a card over:** it flips.
* **Finishing a quest:** its stamp presses down in the journal, with a scatter of diamonds. Saving a card gets the same scatter.
* **Inviting a tap:** the middle card of an untouched hand gives a small wiggle, four times at most.
* **Touching things:** worlds, characters and Polaroids hop or straighten up.

If the device asks for less motion, none of these play.

### Voice

Curious and encouraging, with short sentences. Say what the person did, such as "Named three birds at the park". Never count it, as in "18 tasks completed". Never tell someone they missed, failed or fell behind.

## Accessibility and layout

* Cards are real buttons. A keyboard can reveal, open, swap and save. Buttons and links are at least 44px tall. The focus ring is Forest with a Paper gap, so it shows on Forest too.
* A face-down card is announced as "Card 1 of 5, face down". When it turns over, focus moves to the open quest, and a screen reader hears its type and title.
* Colour never carries meaning alone. Every card prints its type.
* If the device asks for less motion, cards and stamps change without animation.
* Every screen works at 375px and 1280px wide.

## Risks

| Risk | What we do |
|---|---|
| The someday list starts to feel like a to-do list | No totals, dates or reminders on it |
| Five open cards are too much to choose from | They start face down, so people only compare the ones they turn over |

*Drafted with EGM, the [Elephant-Goldfish Model](https://github.com/google/elephant-goldfish-model)*
