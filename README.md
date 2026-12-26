# THE UNREMEMBERED

**Play it: https://ga-lib.github.io/the-unremembered/**

A psychological mystery game about memory, identity, unreliable narration, and the uncomfortable possibility that the observer is part of the experiment.

**Platform:** Installable Progressive Web App (PWA)  
**Visual direction:** Faithful monochrome graphite / hand-drawn pencil-sketch aesthetic  
**Release target:** Complete, expandable game foundation  
**Hosting target:** GitHub Pages  
**Cost target:** $0 recurring cost; no paid APIs, services, assets, or build tools required

> **Important design distinction:** The game must feel like a game, not a webpage containing story paragraphs. The player explores spaces, inspects objects, speaks to characters, makes free-text decisions, discovers clues, changes hidden state, and unlocks consequences.

---

## 1. Project vision

THE UNREMEMBERED is a single-player, text-led psychological mystery presented through atmospheric illustrated environments. The player controls **Galib**, who wakes in an unfamiliar bedroom at 03:17 AM. Messages arrive from an unknown number. A mirror behaves incorrectly. A child remembers events that have not happened. A mysterious figure called **N** claims to be a decision Galib never made. A fourth presence appears to exist outside the story itself.

The central mystery gradually shifts from *what is happening to Galib?* to *who is observing, authoring, and changing this world?*

The game should create tension through uncertainty, contradictions, environmental storytelling, character behavior, and player memory—not through cheap jump scares or random obscurity.

### Core experience

- Explore hand-drawn locations and inspect objects.
- Enter natural-language actions rather than choosing only fixed dialogue options.
- Receive consistent, state-aware outcomes.
- Track clues, memories, contradictions, relationships, and unresolved questions.
- Revisit locations after the world has changed.
- Discover optional content by noticing details and asking unusual questions.
- Make decisions that alter later scenes and endings.
- Play offline after the PWA has been installed and its assets cached.

---

## 2. Non-negotiable constraints

1. **Free-only stack.** Do not require paid hosting, paid APIs, paid AI inference, paid asset libraries, or paid software.
2. **GitHub is the source of truth.** All source code, documentation, story data, and original project assets must be committed to the repository.
3. **GitHub Pages deployment.** The app must build as a static site and deploy through GitHub Actions to GitHub Pages.
4. **No mandatory backend.** The initial complete game must work without a server, account, database, API key, or network connection after its assets have been cached.
5. **No secret keys.** Never ask the player to provide an API key. Never commit secrets.
6. **No fake AI.** Do not claim that a live LLM is powering the game. Natural-language input must be handled by a transparent, deterministic local parser and authored response system unless a genuinely free, optional local model is added later.
7. **No copyrighted franchise imitation.** Create original characters, scenes, dialogue, symbols, and sound. Do not copy the art or story of existing games, films, anime, or books.
8. **Accessible and responsive.** Support mobile-first layouts, desktop layouts, keyboard use, reduced motion, readable contrast, and scalable text.
9. **Preserve player progress.** Autosave safely and provide export/import of saves.
10. **No unfinished placeholders in the release.** Every visible button and interaction must work. If a feature is not implemented, do not display it as if it works.

---

## 3. Recommended free technology stack

Keep the implementation intentionally simple and maintainable.

| Area | Technology | Purpose |
|---|---|---|
| App | React + TypeScript + Vite | Responsive game interface |
| Styling | CSS variables + CSS Modules or plain organized CSS | Sketch-inspired visual system |
| Routing | Lightweight client-side state/router | Scene navigation |
| Story engine | TypeScript data-driven state machine | Branches, flags, conditions, endings |
| Natural-language actions | Local deterministic intent parser | Interpret player-entered actions |
| Persistence | IndexedDB, with localStorage fallback | Save slots and game state |
| PWA | Web App Manifest + Service Worker / Workbox if needed | Installability and offline caching |
| Tests | Vitest + React Testing Library + Playwright where practical | Unit and flow testing |
| CI | GitHub Actions | Automated checks and deployment |
| Hosting | GitHub Pages | Free static hosting |
| Art | Original generated drawings or self-created SVG/CSS illustrations | Consistent graphite scenes |
| Audio | Original recordings or clearly licensed CC0 audio | Optional atmosphere |

Use current stable package versions at implementation time. Prefer a small dependency footprint. Do not introduce a backend framework or cloud database without a demonstrated need.

### Free asset policy

Use original illustrations created for this project, CSS/SVG environmental drawings, or assets whose license explicitly permits the intended use. Keep an `ASSET_CREDITS.md` file listing each external asset, its creator, source, license, and any attribution requirement. Do not hotlink third-party images at runtime. Store approved assets in the repository.

If image-generation services are unavailable or have usage limits, the game must still run using original SVG/CSS sketch illustrations and texture overlays. The visual direction must not depend on paid image generation.

---

## 4. Visual direction: faithful graphite sketch

The visual identity must match the scenes established for the story:

- Monochrome graphite, charcoal, and pencil drawing.
- Rough, visible hand-drawn linework.
- Paper grain, faint smudges, cross-hatching, imperfect outlines.
- Strong negative space and deep shadow.
- Surreal architecture: impossible corridors, repeated doors, rooms behind walls.
- Human figures mostly as silhouettes or partially obscured forms.
- Mirrors, photographs, old phones, envelopes, wardrobes, chairs, and handwritten notes as recurring visual motifs.
- Restrained animation: subtle flicker, drifting dust, slow parallax, pencil-line reveal, and gentle distortion.
- No colorful neon cyberpunk aesthetic, glossy 3D, generic fantasy UI, cartoon mascots, or bright game-dashboard styling.

### Art direction by scene

| Scene | Required visual treatment |
|---|---|
| First bedroom | Unfamiliar dark bedroom, bed, wardrobe, small mirror, phone glow, rain at the window |
| Photograph | Old monochrome photograph of the same room, with a mysterious figure |
| Mirror | Antique mirror whose reflection can diverge from the player |
| Corridor | Narrow impossible corridor, repeated doors, distant child silhouette |
| N's arrival | Tall dark-coated figure with obscured face, graphite texture |
| Second bedroom | Identical room containing another sleeping version of Galib |
| Fourth chair | Empty chair with a visible indentation or implied unseen occupant |
| Author's room | Dark library or workroom, desk, lamp, papers, notebook, unseen writer |
| Chapter transitions | Handwritten chapter number/title over a paper-textured scene |

Use the generated or drawn artwork as scene backgrounds or foreground illustrations, not as a substitute for interface functionality. Keep text as real selectable text, not baked into images.

### UI principles

- The environment should occupy most of the screen.
- The player should feel inside a scene, not inside a dashboard.
- Use a restrained journal / evidence drawer for discovered information.
- Keep the action input visually integrated into the environment.
- Avoid excessive cards, gradients, rounded SaaS panels, and conventional admin-dashboard layouts.
- Use a clear hierarchy: scene title, scene art, narrative, interactive objects, action composer, journal.
- On mobile, controls must be reachable with one thumb and not cover important scene details.

---

## 5. Story and canon

The first release must include the complete playable story foundation for Chapters 01–05. The story should be structured so later chapters can be added without rewriting the engine.

### Main characters

**Galib**  
The player character. Wakes in an unfamiliar bedroom. His memories and identity are not fully reliable. The player controls his actions, but the game should gradually question what control means.

**N**  
A mysterious figure who claims to be the decision Galib never made. N remembers alternative possibilities and has knowledge of previous iterations. N's identity is unstable. N is not simply a villain or a trustworthy guide.

**The Child**  
A child who calls Galib by name and remembers events that have not happened. The child is connected to the room, the memory system, and a concealed part of Galib's history. Do not reveal the full truth early.

**The Fourth Character**  
An initially unseen presence associated with an empty chair and the fourth entry in an original record. It appears to decide what becomes real. Its identity must be revealed through evidence and consequences, not a premature exposition dump.

**The Author**  
A presence associated with a desk, notebook, and the act of writing. The Author may be connected to the player, narrator, or world-building process. Preserve ambiguity until the story earns a reveal.

### Chapter outline

#### Chapter 01 — The First Memory
- Galib wakes at 03:17 AM in an unfamiliar bedroom.
- An unknown number messages: “Don't turn around.”
- The message claims this has happened before.
- The room contains a wardrobe, a mirror, and writing on a wall.
- The player is asked what they remember before falling asleep.
- Player input should establish optional memory details that can return later.

#### Chapter 02 — The Person Who Wasn't There
- A photograph appears in the wardrobe.
- It depicts the same bedroom and a figure wearing Galib's clothes.
- The photograph bears the current date.
- The mirror's reflection holds a photograph Galib does not hold.
- Galib receives a call from his own number.
- The voice says: “You're the one copying him.”
- The mirror becomes an unreliable information source.

#### Chapter 03 — The Child Who Remembered Tomorrow
- A child calls Galib by name from behind a newly appeared door.
- An envelope warns against answering immediately.
- N arrives and introduces itself.
- A sleeping duplicate of Galib appears in an identical room.
- The duplicate claims Galib is not the original.
- The player learns that investigating can change what is being investigated.
- Do not force a single interpretation of the duplicate.

#### Chapter 04 — The Fourth Person
- N claims to be “the decision you never made.”
- An empty fourth chair appears.
- An original record lists Galib, N, the Child, and an unidentified fourth entry.
- A file called `PLAYER.log` suggests an observer is involved.
- The fourth presence speaks without appearing.
- N warns that the fourth presence may replace the world.
- The player sees an Author's room through the mirror.

#### Chapter 05 — The Author's Room
- The player can investigate the fourth file, hide it, destroy a copy, show it to N, or ignore it.
- The Author's room becomes explorable.
- The player discovers evidence that some chapter events were recorded before they happened.
- N's memory begins to deteriorate.
- The Child's earlier statements gain new possible meanings.
- End the first major arc with a consequential reveal and at least three distinct ending paths or ending conditions.
- Keep a clear hook for future chapters without making the first release feel unfinished.

### Story quality rules

- Do not repeat the same “mysterious message” trick in every scene.
- Each chapter must reveal new evidence, change a relationship, or alter the player's understanding.
- Use concrete details that can be remembered and reinterpreted.
- Do not make every character omniscient.
- Characters can lie, misunderstand, forget, or be mistaken.
- Make contradictions meaningful and trackable.
- Avoid random twists that invalidate all prior choices.
- Maintain a canon document and a continuity test checklist.
- Keep dialogue concise and atmospheric; reserve long exposition for optional records.

---

## 6. Gameplay systems

### 6.1 Free-text action system

The player can type natural-language actions such as:

- “I inspect the photograph.”
- “I ask N what it remembers.”
- “I refuse to answer the child.”
- “I turn away from the mirror.”
- “I compare the handwriting.”
- “I wait without moving.”
- “I ask the sleeping version who created him.”

The game must not pretend to understand arbitrary language perfectly. Implement a local parser that:

1. Normalizes text safely.
2. Detects action verbs, target nouns, character names, and relevant phrases.
3. Maps the input to a small set of intents.
4. Checks whether the target exists in the current scene.
5. Checks story conditions and hidden state.
6. Selects a contextual authored outcome.
7. Records the action and outcome in the event log.
8. Falls back gracefully when no intent is recognized.

Use synonym lists and fuzzy matching carefully. The player must always be able to choose a discovered object from an accessible object list if text parsing fails. Do not punish spelling mistakes. Offer a subtle clarification rather than a dead end.

### 6.2 Exploration

Every scene should define inspectable targets. Examples:

- Wardrobe
- Mirror
- Phone
- Photograph
- Envelope
- Door
- Empty chair
- Notebook
- Sleeping duplicate

Inspecting an object can reveal text, a new visual state, an interaction, a clue, or a state change. Some objects should change after revisiting them.

### 6.3 Dialogue

Characters should have:
- Knowledge boundaries.
- Relationship / trust state.
- Current emotional state.
- Memory of selected player actions.
- Dialogue variants based on discovered evidence.
- Contradictions that can be challenged later.

### 6.4 Decisions and branches

Do not make every action a binary choice. Support:
- Free-text actions.
- Inspect / interact actions.
- Dialogue questions.
- Waiting / doing nothing.
- Revisiting earlier locations.
- Optional clues.
- Irreversible decisions with clear narrative weight.

Branching should be implemented with flags, conditions, and consequence records rather than an unmaintainable web of duplicated story pages.

### 6.5 Journal and evidence

Provide an in-game journal with sections:
- Memories
- Evidence
- Character statements
- Contradictions
- Unanswered questions
- Chapter history

Each entry should record when and how it was discovered. The journal should distinguish confirmed observations from character claims and player theories.

### 6.6 Hidden state

Track at least these variables internally:

- `memoryDebt`
- `identityDrift`
- `observationPressure`
- `contradictionIndex`
- `nTrust`
- `childTrust`
- `authorAwareness`
- `fourthPresence`
- `playerAwareness`
- `timelineIntegrity`
- `discoveredClues`
- `visitedScenes`
- `actionHistory`
- `characterKnowledge`
- `unresolvedQuestions`

Do not expose numerical values by default. Show subtle narrative symptoms instead. Add an optional developer/debug view that is disabled in production.

---

## 7. Hidden psychological mechanics

These mechanics must be deterministic, testable, and connected to story outcomes.

### Memory debt
When the player chooses to suppress, trade, or abandon a memory, record the debt. The missing detail may return in a distorted form. Never silently delete a player's save data.

### Identity drift
Contradictory memories and interactions with duplicates can change Galib's identity state. Show effects through dialogue, journal descriptions, and environmental details.

### Observation pressure
Repeatedly inspecting an object may cause it to change, disappear, or become aware of the observation. Do not trigger this randomly; use explicit thresholds and scene rules.

### Contradiction index
Track incompatible statements and evidence. A high contradiction index can unlock confrontations or cause a character to revise its account. Contradictions must be stored with their sources.

### Temporal inversion
Some messages or clues may appear before the events that explain them. The system must record both discovery order and in-world event time.

### Character autonomy
Characters can refuse, interrupt, conceal information, or act outside the player's immediate request. Their behavior must follow authored rules and known motivations.

### Reality consensus
When two or more sources disagree, the game may preserve multiple possible interpretations. The player can investigate rather than being told which source is correct.

### N deterioration
N's knowledge and memory can degrade based on story conditions. Do not use this as a random meter; tie it to specific events and thresholds.

### Fourth-wall contamination
Player-level observations may be referenced by the game, but do not claim to access data outside the game, read private information, or inspect the player's device. The game may refer only to in-game actions and the text the player has entered.

---

## 8. Save system and privacy

- Autosave after meaningful state changes.
- Support at least three local save slots.
- Include manual save and load.
- Include a clear new-game confirmation.
- Export a save as JSON.
- Import a validated save JSON.
- Include a reset option with confirmation.
- Version save schemas and migrate old saves safely.
- Store progress locally using IndexedDB, with a fallback where possible.
- Do not collect analytics or transmit player text.
- Do not use cookies for tracking.
- Do not send game content to external AI services.

---

## 9. PWA and offline requirements

- Valid `manifest.webmanifest`.
- App name: `THE UNREMEMBERED`.
- Short name: `UNREMEMBERED`.
- Original icons in required sizes.
- Service worker caches the app shell and essential local assets.
- Offline launch after first successful load.
- Clear offline / update status without intrusive popups.
- Correct theme color and display mode.
- Install prompt shown only when the browser supports it.
- App must remain usable if installation is unavailable.
- Avoid caching stale story data in a way that corrupts saves.
- Provide a safe update flow and version display.

Test the deployed PWA over HTTPS, since service workers and installation require a secure context. GitHub Pages supplies HTTPS for published sites.

---

## 10. Accessibility and responsive behavior

- Mobile-first layout, including narrow screens.
- Desktop layout that uses the wider scene without stretching text excessively.
- Keyboard navigation and visible focus.
- Semantic buttons, inputs, headings, and dialogs.
- Screen-reader labels for interactive objects.
- Reduced-motion support.
- Adjustable text size.
- High-contrast text over imagery.
- Do not encode meaning using color alone.
- Provide a text-only scene fallback if an image fails to load.
- Keep the action composer usable with a mobile keyboard open.

---

## 11. Suggested repository structure

The AI coding agent may refine this structure, but must preserve clear separation of concerns.

```text
the-unremembered/
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy.yml
├── public/
│   ├── icons/
│   ├── images/
│   ├── audio/
│   ├── manifest.webmanifest
│   └── robots.txt
├── src/
│   ├── app/
│   ├── components/
│   │   ├── SceneView/
│   │   ├── ActionComposer/
│   │   ├── ObjectHotspot/
│   │   ├── DialoguePanel/
│   │   ├── Journal/
│   │   ├── EvidenceBoard/
│   │   ├── SaveManager/
│   │   └── Settings/
│   ├── engine/
│   │   ├── state/
│   │   ├── parser/
│   │   ├── conditions/
│   │   ├── consequences/
│   │   ├── timeline/
│   │   └── save/
│   ├── story/
│   │   ├── chapters/
│   │   ├── characters/
│   │   ├── clues/
│   │   └── canon/
│   ├── styles/
│   ├── hooks/
│   ├── utils/
│   └── main.tsx
├── tests/
│   ├── engine/
│   ├── story/
│   └── e2e/
├── docs/
│   ├── GAME_DESIGN.md
│   ├── STORY_BIBLE.md
│   ├── MECHANICS.md
│   ├── ASSET_CREDITS.md
│   └── TEST_PLAN.md
├── .gitignore
├── index.html
├── package.json
├── README.md
├── tsconfig.json
└── vite.config.ts
```

---

## 12. Testing and acceptance criteria

The project is not complete until the following are verified.

### Build and quality
- [ ] Clean install succeeds from the lockfile.
- [ ] TypeScript type-check passes.
- [ ] Lint passes if configured.
- [ ] Production build succeeds.
- [ ] No critical console errors.
- [ ] No broken local asset paths.

### Game experience
- [ ] New game starts at Chapter 01.
- [ ] All Chapters 01–05 are playable.
- [ ] Free-text actions are interpreted consistently.
- [ ] Unknown input receives a useful fallback.
- [ ] Objects can be inspected and revisited.
- [ ] Character dialogue changes based on state.
- [ ] Hidden mechanics affect later scenes.
- [ ] At least three meaningful ending paths exist.
- [ ] Journal and evidence records update correctly.
- [ ] No dead-end interaction blocks all progress.

### Persistence
- [ ] Autosave works.
- [ ] Three save slots work.
- [ ] Reload restores progress.
- [ ] Export/import works.
- [ ] Invalid save files are rejected safely.
- [ ] Save migrations do not erase progress.

### PWA
- [ ] Manifest validates.
- [ ] Service worker registers in production.
- [ ] Installability works on supported browsers.
- [ ] App shell loads offline after first successful load.
- [ ] Offline story play works.
- [ ] Update flow does not corrupt save data.

### Visual and accessibility
- [ ] The graphite sketch visual direction is consistent across all chapters.
- [ ] No generic dashboard appearance.
- [ ] Mobile and desktop layouts work.
- [ ] Keyboard navigation works.
- [ ] Reduced motion works.
- [ ] Scene text remains readable over artwork.

### Deployment
- [ ] GitHub Actions workflow passes.
- [ ] GitHub Pages deployment succeeds.
- [ ] Base path works for a project repository (not only a root domain).
- [ ] README includes the actual deployed URL once known.
- [ ] No paid service or secret is required.

---

## 13. GitHub Pages deployment notes

For a repository named `the-unremembered`, the deployed project URL will normally be:

`https://YOUR_GITHUB_USERNAME.github.io/the-unremembered/`

The app must use a correct Vite `base` path. Prefer deriving it from the build environment or documenting a simple repository-name configuration. Do not hardcode a personal username.

Deployment should use GitHub Actions with the official Pages artifact upload and deployment actions. The repository owner must enable GitHub Pages with **GitHub Actions** as the build and deployment source if it is not already enabled.

GitHub Free supports Pages for public repositories. Check the current GitHub plan and Pages terms before changing repository visibility or using the project for commercial purposes.

---

## 14. Development workflow

1. Create or use a GitHub repository.
2. Add this README and the master build prompt.
3. Give the master prompt to the AI coding agent with repository access.
4. Ask the agent to inspect the repository before changing files.
5. Require small, logical commits.
6. Require the agent to run tests and production builds.
7. Review the Actions tab for CI and deployment failures.
8. Open the GitHub Pages URL on desktop and phone.
9. Test offline behavior after the first successful load.
10. Export a save before major updates.

### Definition of done

The project is done when the player can install the PWA, start a new game, play all five chapters, use free-text actions and object interactions, discover clues, experience state-dependent character behavior, reach multiple endings, save and restore progress, and continue playing offline—with the visual identity consistently matching the graphite-sketch scenes.

A successful deployment alone is not completion. A polished, playable, tested game is completion.
