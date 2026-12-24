# English RPG — World Campaign

A static English-learning RPG with Supabase cloud progress. The production site is [English RPG](https://sushchikkk.github.io/english-rpg/).

## Release 11.1 — Study Quality

- **Grammar Lab · Mixed Challenge:** 48 original A2–B1+ questions spanning eight grammar areas, balanced ten-question rounds, shuffled choices, no topic hints before answering, detailed Russian explanations, a topic breakdown and links back to relevant lessons. Retry only incorrect answers or start a fresh round. This is formative practice, not XP or CEFR evidence.
- **Resume:** remembers the most recently opened lesson per user in the current browser. Unsubmitted campaign answers are kept locally and matched to the exact question/choice version; only a confirmed server submission clears them.
- **Journal:** prevents duplicate submissions, preserves drafts on failed writes, and reports a confirmed write separately from a failed history refresh. Handles account changes and pagination.
- **Cloud:** visible sync retry for failed loads, serializes vocabulary writes and prevents a delayed response for a previous account from changing the current data. No schema migrations or student progress resets in this release.

## Verification

Node.js 22+ (tested with Node 24):

```sh
npm ci
npm test
```

The tests validate the campaign and world content references, mixed grammar bank, and load the actual `index.html` entry point into a synthetic DOM with a mocked Supabase client. They exercise navigation, journal writes/duplicates/errors, local answer drafts and a complete mixed practice round. They do **not** make real user-account writes or prove a real authenticated browser session. Keep server-grading keys and privileged keys out of the frontend.

Existing third-party dictionary sources retain their original attribution and separate licenses (`CMUDICT-LICENSE.txt`, `OPENRUSSIAN-LICENSE.txt`, `WORDNET-LICENSE.txt`).
