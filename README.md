# The Unremembered

**[Play it](https://ga-lib.github.io/the-unremembered/)**: free, in the browser, on a phone or a computer. Nothing to install and no account.

You wake at 03:17 in a room you do not know, and a phone tells you not to turn around. A psychological mystery drawn in pencil, with five chapters and six endings.

![The first room: a dark bedroom with a glowing phone on the bed, and the story beside it](docs/screenshot.png)

## How to play

Tap a ring on the drawing, pick a suggested action, or type what you want to do, such as "open the wardrobe". The journal keeps what you saw apart from what you were told. Early choices come back later and decide which endings you can reach.

## How it works

- **Typed actions without a language model.** A small parser in `src/engine/parser.ts` matches a sentence to something that is possible in the current scene. If it does not understand, it says so and offers what works now. The story never moves on a sentence it did not understand.
- **The story is data.** Chapters in `src/story` describe places, objects, conditions and results. The engine applies them, so the same choices always give the same story.
- **Works offline.** A service worker stores the whole game after the first visit, and it can be installed like an app.
- **Private.** Progress stays in the browser, with three save slots and backup files. Nothing the player types is sent anywhere.
- **Accessible.** It can be played with a keyboard, text size can be changed, and movement can be turned off.

Built with React, TypeScript and Vite.

## Run it

Needs Node.js 24.

```bash
npm ci
npm run dev
```

`npm test` runs 144 tests of the engine, the story, the saves and the screens. Each push to `main` is tested and published to GitHub Pages. `npm run check:live` checks the published game.

## More about the design

These give away the story:

- [Game design](docs/GAME_DESIGN.md)
- [Mechanics](docs/MECHANICS.md)
- [Story bible](docs/STORY_BIBLE.md)
- [Test plan](docs/TEST_PLAN.md)

Pictures and sound were made for this game. Fonts and software are listed in the [asset credits](docs/ASSET_CREDITS.md).

## Licence

[MIT](LICENSE). The fonts keep their own licences, listed in the [asset credits](docs/ASSET_CREDITS.md).
