# Test plan

## Automatic checks

| Command | What it does | When it runs |
|---|---|---|
| `npm test` | All unit, story and interface tests | On every push and pull request |
| `npm run build` | Type check, build, file list for offline play, and proof that the testing panel is left out | On every push and pull request |
| `npm run check:offline` | Plays the built game in a real browser with the server switched off, then updates it | By hand, after `npm run build` |
| `npm run check:live` | Plays the published game in a real browser, then again with every address blocked | By hand, after publishing |

A push to `main` is published only if the tests and the build pass. The two browser checks use Microsoft Edge on Windows with a temporary profile. Set `BROWSER_PATH` to use another Chromium browser.

### What the tests cover

| Area | Covered | File |
|---|---|---|
| Typing | Synonyms, spelling mistakes, refusals, accents, and help when text is not understood | `src/engine/engine.test.ts` |
| Rules | Same input gives same result, one-time effects, score limits, unavailable actions, order of events | `src/engine/engine.test.ts` |
| Chapters | Each chapter's choices, second routes to clues, and every clue being reachable | `src/engine/engine.test.ts` |
| Endings | A full path to each of the six endings, and the fallback when one is not earned | `src/engine/engine.test.ts` |
| No dead ends | 300 repeatable games that only tap offered choices, each reaching an ending | `src/engine/engine.test.ts` |
| Story links | No scene names a missing object, clue or question | `src/engine/engine.test.ts` |
| Saving | Reload, quick saves, blocked storage, damaged saves, invalid files, and older versions | `src/engine/saves.test.ts` |
| Playing | Chapter 1 from start to finish by typing, continuing, the journal, and names for screen readers | `src/ui/App.test.tsx` |
| Saved games | Slots, confirmations, backup files there and back, and full or damaged slots | `src/ui/SavesPanel.test.tsx` |
| Last page | The count of things noticed | `src/ui/ChapterEnd.test.tsx` |
| Testing panel | It shows the state and changes nothing | `src/ui/TestPanel.test.tsx` |

## Checks by hand

Do these before a release that changes the interface. "Last checked" says what was really done, and when.

| Check | How | Last checked |
|---|---|---|
| Phone size | 390×844: title, a scene, choices, each panel. Nothing cut off, no sideways scrolling | 26 December 2026, in a phone-sized window |
| Desktop size | 1280×800: the same | 26 December 2026 |
| New and returning game | Start, close, open again, continue | 26 December 2026 |
| Offline | `npm run check:offline` and `npm run check:live` | 26 December 2026 |
| Keyboard only | Tab reaches every control and place in the drawing with a visible mark. A game can be started, typed in and saved. Escape closes a panel and returns to its button | 26 December 2026, on the title, the first scene and the journal only |
| Reduced movement | Settings, Movement, "Keep the drawing still". Nothing moves, and the choice is kept | 26 December 2026, in the first scene |
| A real phone | Sound, on-screen keyboard, installing, and playing in flight mode | Not yet |
| Sound by ear | Rain starts and stops, the phone buzzes and rings, and Off is silent | Not yet |
| Screen reader | Finish chapter 1 with a screen reader | Not yet |
| Other browsers | Firefox and Safari | Not yet |

## Known limits

- After the window changes size, the drawing is not centred again until the next thing is looked at.
- When a choice disappears after it is pressed, as with "Say nothing", keyboard focus is not moved to a new place. Tab carries on from nearby, but a screen reader may lose its position.
- Safari has no install prompt that a page can show, so the install button does not appear there. The game can still be added to the home screen from the share menu.

## Reporting a problem

Note the browser, the screen size and what you typed or tapped. A backup file from **Saved games** holds the whole game up to that point. It includes the memory written on the wall, so read it before you share it.
