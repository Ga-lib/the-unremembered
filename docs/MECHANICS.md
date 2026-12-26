# Mechanics

How the rules work, and where they live in the code. This gives away how every ending is reached.

| Part | Where |
|---|---|
| Rules for a turn | `src/engine/engine.ts` |
| Reading what the player types | `src/engine/parser.ts` |
| Saving | `src/engine/saves.ts` |
| Story data | `src/story/` |
| Shape of all of it | `src/engine/types.ts` |

The engine takes a story, a game state and one input, and returns a new state. It never changes the state it was given and uses no chance or clock, so the same inputs always give the same game.

## One turn

1. The input becomes an object to look at or an action to do.
2. The first response whose condition holds is used, so responses are listed from most to least specific.
3. The turn is added to the history, and the response's effects are applied in order.
4. The scene's events are checked once, in order. Each event can happen once in a game. If an event ends the chapter or changes the scene, the rest are skipped.
5. The new state is saved.

An event only sees flags set earlier in the same pass. Events that must come a turn apart are therefore listed in reverse: `secondMessage` comes before `firstMessageSettled`, which it waits for.

### Conditions

`flag`, `clue`, `visited`, `atLeast` (a score), `looks` (how often an object has been looked at), `turns` (turns in this scene), and `not`, `all`, `any` to combine them.

### Effects

`set` a flag, `add` to a score, add a `clue`, open a `question` or `resolve` it, record what a character `knows`, `ask` for the memory, `goto` a scene, `endChapter`.

Each `add` has an id and is applied once per game, so repeating an action never adds to a score twice. Scores start at 0 and stay between 0 and 10.

## Reading what the player types

The text is put in lower case, without accents or punctuation. Then, in this order:

1. The exact label of an action.
2. A refusal, such as "don't turn around". It is matched to an action that means refusing or waiting, never to the thing being refused.
3. The longest written phrase for an action.
4. A verb with a target, such as "open" and "wardrobe". There are 20 kinds of verb, each with its synonyms.
5. A named object, which means looking at it.

Small spelling mistakes are allowed in words of five letters or more. Anything else is "not understood": it is kept in the history, takes no turn, and offers up to four things that work now.

`when` decides whether something can be done at all. `suggest` only decides whether it is offered. Anything available can be typed, offered or not.

## Hidden scores

These are never shown to players. "Before the choice" means before the last decision in chapter 5.

| Score | Changed before the choice by | Changed by the last choice |
|---|---|---|
| `memoryDebt` | Refusing the memory +1; answering the child early +1 | Hiding the file +2; tearing the copy +1 |
| `identityDrift` | Answering your own number +1; accepting its claim +1; answering the child early +1; entering the second bedroom +1; refusing the log +1 | Tearing the copy +2 |
| `observationPressure` | Turning around at once +1; taking the photograph first +1; entering the second bedroom +1; sitting in the fourth chair +2 | |
| `contradictionIndex` | Each contradiction found +1, up to 13 of them | |
| `nTrust` | Asking N what he remembers +2; challenging N −1; taking his side about the voice +1 | Showing N the file +2 |
| `childTrust` | Letting the child finish +2 | |
| `authorAwareness` | Finding contradiction X11 +1 | Preserving the file +1 |
| `fourthPresence` | Reading the log +1; challenging the Fourth +1 | Opening the file +2; hiding it −1 |
| `playerAwareness` | Looking in the mirror first +1; watching from the doorway +1; reading the log +2; finding X09 +1 | Opening the file +1 |
| `timelineIntegrity` | Waiting before turning +1; rejecting the voice's claim +1; leaving the fourth chair empty +1 | Preserving the file +2; ignoring it +1 |

### What the player notices

From chapter 3, a score that reaches a threshold adds one quiet line, once. Each also waits for a set number of turns in the scene, so that they do not all arrive together. In chapter 5 they also wait for the Author to speak, and stop at the decision. They are in `src/story/thresholds.ts`.

| Score | Thresholds |
|---|---|
| `childTrust` | 2 (chapter 3 only) |
| `nTrust` | 2, and 4 from chapter 4 |
| `observationPressure` | 2, 4 from chapter 4, 6 in chapter 5 |
| `timelineIntegrity`, `memoryDebt` | 2 |
| `identityDrift` | 2, 4, and 6 from chapter 4 |
| `fourthPresence`, `playerAwareness` | 2 from chapter 4 |
| `contradictionIndex` | 6 from chapter 4, 10 in chapter 5 |
| `authorAwareness` | 1 in chapter 5 |

Two scores also change something else. In chapter 3, the child can be asked about her note once `childTrust` is 2. The log adds "READER: PRESENT" once `playerAwareness` is 3.

## Endings

The last decision applies its scores first. The endings are then checked in this order, and the first that fits is used. The rules are in `src/story/chapter5.endings.ts`.

| Order | Ending | Decision | Needs, after the decision | In practice, before it |
|---|---|---|---|---|
| 1 | Reconciled Record | Preserve the file | `timelineIntegrity` 4, `childTrust` 2 | Let the child finish, and two of: wait before turning, reject the claim, leave the chair empty |
| 2 | Open Record | Open the file | `fourthPresence` 3, `playerAwareness` 3 | Read the log. Challenging the Fourth can replace it if the player also gained 2 `playerAwareness` elsewhere |
| 3 | The Unchosen Door | Show N the file | `nTrust` 4 | Ask N what he remembers |
| 4 | Sealed Memory | Hide the file | `memoryDebt` 3 | Refuse the memory, or answer the child early |
| 5 | Refusal | Tear the copy | `identityDrift` 4 | Two of the five things that raise it |
| 6 | The Unfinished Page | Any | Nothing | Ignore the file, or choose something that was not earned |

All six decisions are always offered. The game does not say which have been earned.

## The other hidden mechanics

- **Returning memory.** What the player writes in chapter 1 is kept word for word, up to 280 characters, and appears on a wall again in chapter 2. If they refuse, the game never invents one.
- **Being watched.** Looking at the sleeper in chapter 3 makes his hand move, then a door disappear, one turn at a time. It follows the look and never chance.
- **Contradictions.** Each is recorded once both clues it needs have been found, and the journal names its sources. Finding one does not decide who is right.
- **Order of events.** Every clue keeps the step at which it was found and its time in the story. These can differ.
- **N's memory.** N loses details at set events, not on a meter. In chapter 4, if the player takes his side about the voice, he can no longer say why he asked. In chapter 5 "I got up" becomes "I was going to".
- **The log.** PLAYER.log in chapter 4 is built from this game's history. It lists only what was done, and never why.
- **Being noticed as the reader.** The game refers only to actions and words from this game. It reads nothing else on the device.

## Saves

A save is the whole game state with an app name, a schema version and a time. There is one automatic save and three slots, kept in IndexedDB, or in localStorage if that is blocked. If both are blocked, the game can still be played, and says that progress will be lost when it is closed.

- Imported files can be up to 1 MB. Every field is checked, unknown fields are dropped, and places or clues that are not in the story are refused.
- A damaged save is reported and left alone until the player replaces or erases it.
- When the shape of the state changes, raise `SCHEMA_VERSION` and add a migration with a test. Never change the id of a response, clue or flag that has been published: old saves refer to them.

## The testing panel

Run `npm run dev` and press **Testing** in the top left corner. The panel shows the scores, flags, events and what each is waiting for, what is and is not available, clues, characters' knowledge and the full history. It only reads the game.

It is loaded only while developing. The build leaves it out, and `scripts/build-sw.mjs` stops the build if any trace of it is found.
