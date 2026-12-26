# Game design

This describes the game as it is built. It gives away the story, as do the [story bible](STORY_BIBLE.md) and [mechanics](MECHANICS.md).

## The game in short

You wake at 03:17 in a room you do not know, and a phone tells you not to turn around. You look at things, type what you want to do, and collect accounts that do not agree. At the end you decide what to do with a record that nobody can finish.

It is a single-player mystery in five chapters with six endings. It runs in a browser, can be installed, works offline, and is free.

## What the design protects

1. **It plays as a game.** Every page follows something the player did. The drawing fills most of the screen and can be explored directly.
2. **Accounts, not answers.** The journal keeps what was seen apart from what was said. When two accounts disagree, both stay.
3. **Hidden, but fair.** The game never shows a score. It follows fixed rules, uses no chance, and answers the same choices the same way.
4. **No dead ends.** A player who only taps what is offered always reaches an ending.
5. **Private.** There are no accounts, tracking or outside services. The game only refers to what the player did or typed inside it.

## How a turn feels

1. The drawing shows the place, with rings around what can be looked at.
2. The player taps a ring, picks a suggested choice, or types a sentence such as "open the wardrobe".
3. The story answers in a few lines. The drawing turns to what was just done.
4. Something may then happen by itself: a message, a call, a door that has gone.
5. New clues go to the journal, and the game saves.

If the game does not understand a sentence, it says so and offers up to four things that work now. A sentence it does not understand never moves the story on.

## Chapters

| Chapter | Place | What happens | Main choices |
|---|---|---|---|
| 1. The First Memory | The bedroom | A warning on the phone, rain that stops, and a question about the last thing you remember | Turn around or wait; give a memory or refuse |
| 2. The Person Who Wasn't There | The bedroom again | A photograph with an impossible date, and a call from your own number | Photograph or mirror first; answer or let it ring; accept or reject what the voice says |
| 3. The Child Who Remembered Tomorrow | The corridor | A child behind a door, N, and a sleeper with your face | Let the child finish or interrupt; trust or challenge N; enter or watch |
| 4. The Fourth Person | The record room | Three shadows, four entries, an empty chair and a log of what you did | Read or refuse the log; sit or leave the chair empty; side with N or question the voice |
| 5. The Author's Room | The workroom | The sources behind the story, and a fourth file | What to do with the fourth file |

Early choices come back. They are recalled at the end of each chapter and on the last page, some appear in the log in chapter 4, and together they decide which endings can be reached.

## Characters

- **Galib**, the player's character, who is not sure what he did.
- **N**, who says he is the decision you never made. He loses details as evidence appears.
- **The Child**, who waited behind a door.
- **The Fourth**, who keeps records but never reasons.
- **The Author**, who writes down what the others say.

The [story bible](STORY_BIBLE.md) sets out what each one knows, wants and must never say.

## The journal

It has six sections: evidence, statements, memories, contradictions, questions and what happened. Each clue records whether it was seen, told, suspected or in conflict, where it came from, its time in the story, and the step at which it was noticed.

## Look and sound

- Pencil drawing in black, white and grey. Nothing depends on colour.
- Two materials: dark drawing and light paper, with a torn pencil edge between them.
- Averia Serif Libre for reading, Waiting for the Sunrise for handwriting, and VT323 for the phone's screen.
- Movement is limited to rain, a flicker of light and words being written. All of it can be turned off.
- Rain, the phone and the pencil are made in the browser. There are no recordings and no music.

[Asset credits](ASSET_CREDITS.md) lists where everything comes from.

## Screens

- **Phone:** the drawing is above, the page is below, and the choices are strips to swipe. When the keyboard opens, the page takes most of the space.
- **Desktop:** the drawing fills the window, with a column of paper on the right.
- **Panels:** journal, saved games, settings and credits open as sheets of paper over the game.

## Comfort and access

- Text size, movement, contrast and sound can be changed. Movement and contrast start from the device's own settings.
- Every place in the drawing is a named button, and every choice can also be typed or tapped.
- New story text is announced to screen readers.

[The test plan](TEST_PLAN.md) says which of these have been checked, and how.

## Saving

The game saves after every turn. There are three slots for moments worth keeping, and backup files to move a game between devices. The game asks before anything is erased or replaced.

## Left out on purpose

- Visible scores, a sanity meter, timers, fighting and random events.
- Accounts, adverts, payments, tracking and AI services.
- Any claim to know the player's files, location or identity.
