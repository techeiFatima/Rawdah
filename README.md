# Rawdah (روضة) — A Living Quranic Garden

*Grow through the Quran.*

Rawdah is a calm, garden-based companion for understanding the Quran and practising its
teachings. Each day brings one verse with its surrounding context, a labelled explanation,
three suggested practices and an evening reflection question. Taking part — reading,
practising, reflecting — grows a hand-drawn Persian-style garden.

**Read → Understand → Practice → Reflect → Grow**

## Running it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # runs content validation first, then the production build
npm start
```

Tests:

```bash
npm test             # unit tests for the garden logic (vitest)
npm run build && npm run test:e2e   # browser tests against the production build (Playwright)
```

If Playwright's own browser is not installed, set `CHROMIUM_PATH` to an existing Chromium binary.

### Static copy on GitHub Pages

`.github/workflows/pages.yml` builds a static export (`PAGES_BASE_PATH=/Rawdah npm run build`
writes it to `out/`) and deploys it on every push. Enable it once under
**Settings → Pages → Source: GitHub Actions**. The static build turns off Cache Components,
which Next.js does not yet support with static export; the app works the same.

## Principles

- **The Quran is the only religious source.** No hadith, tafsir narrations, other books or
  motivational quotes are used. `npm run validate` rejects lesson text that cites them.
- **Explanations are not the words of Allah.** Every explanation is labelled as written for
  Rawdah, and each lesson carries a review status. All 30 are currently **drafts awaiting
  review by a qualified scholar**.
- **No scores, streaks, rankings or punishment.** The garden reflects participation, never
  Allah's judgment. Nothing wilts for a missed day, and missed days never skip lessons.
- **The garden's symbols are artistic.** Olive for patience, sunflowers for gratitude and so on
  are associations made for the illustration, not Quranic claims.

## Sources and licences

| Content | Source | Licence |
|---|---|---|
| Arabic text | Tanzil Quran Text, Uthmani, v1.1 (tanzil.net) | CC BY 3.0. Shown verbatim, with attribution and a link to tanzil.net |
| English translation | Saheeh International, via Tanzil (`en.sahih`) | Tanzil: **non-commercial use only**; other uses need permission from the translator or publisher |
| Persian translation | Naser Makarem Shirazi, via Tanzil (`fa.makarem`) | Same as above |
| Surah names and metadata | Quran.com API v4 `/chapters` | — |

The raw downloads are in `data/source/`, with their SHA-256 checksums pinned in
`data/source/SOURCES.json`. **Before any public or commercial release, confirm the
translation permissions.**

## Content pipeline and validation

```
data/source/ (verbatim downloads)
   └─ npm run build:quran ─▶ src/data/quran/*.json   (lesson verses, surah list)
                           ▶ public/quran/surah/*.json, public/quran/search.json
src/content/lessons.ts     (lessons reference verses by surah:ayah — no Quran text inside)
```

`npm run validate` (also run before every build) checks:

1. Source files match their pinned checksums, and Tanzil's copyright notice is intact.
2. All 6,236 verses exist in Arabic, English and Persian, with the correct counts per surah.
   The basmala is split off verse 1 for display and the round trip is checked byte for byte.
3. The generated files match the source exactly.
4. All 30 lessons cite exactly the specified references, in order. Each context range contains
   the lesson's verse, and every field exists in en, ar and fa.
5. Every phrase quoted in an explanation appears verbatim in the translation shown for that lesson.
6. No forbidden sources are cited (hadith, tafsir, "scholars say", and similar).

Other validation commands:

- `npm run validate:online` also compares every lesson verse with Quran.com's `text_uthmani`.
  It needs network access to `api.quran.com`.
- `npm run validate:release` fails while any lesson is still a draft.

### Content review process

1. A qualified scholar reviews each lesson in `src/content/lessons.ts` for:
   - the context note
   - the explanation
   - the practices
   - the reflection question
   - the choice of context range
2. Change the lesson's `review` field to `{ status: "reviewed", reviewer, date }`.
3. `npm run validate:release` must pass before public release.

The explanation and context notes are currently in English only; the app says so when shown
in Arabic or Persian. Practices and reflection questions are available in all three languages.

## Your data and the limits of local storage

There are no accounts and no server. Everything is kept in `localStorage` under `rawdah:v1`:

- preferences
- garden state and growth history
- activity records
- assigned lessons
- favourites
- the journal

Limits of this approach:

- Data stays in one browser on one device. It does not sync.
- Clearing site data, private browsing or automatic browser clean-up can erase it.
- Space is limited (typically around 5 MB per site), and the data is **not encrypted**.
- Use **Settings → Export backup** and **Import backup** to keep or move a copy. The journal can
  also be exported as Markdown.

## How the garden works

These rules live in `src/lib/garden.ts` and are covered by unit tests in `tests/unit/`.

- **Daily lessons.** A lesson is assigned using the local calendar date, and only on days you
  open the app. Each new lesson continues from the last one.
- **Care records.** Each act of care (read, each practice, reflect) is stored per
  `date | lesson | action`, so repeating an action on the same day earns nothing extra.
  A practice ticked by mistake can be unticked the same day, but growth already reached stays.
- **Growth.** Each of the ten elements grows through five stages. Structures appear as overall
  participation grows: hedges, wall, arches, lanterns, bench, gateway, birds, pavilion.
- **Scene.** The garden is drawn entirely in original SVG with CSS animation. It changes with:
  - time of day (dawn, day, dusk, night with moon and stars)
  - season, which follows your hemisphere
  - gentle rain or snow
  - butterflies, birds, fireflies and drifting leaves

  All animation stops when reduced motion is on.

## Tech

- Next.js 16 (App Router, Cache Components)
- TypeScript
- Tailwind CSS 4
- Framer Motion
- Lucide icons
- Zustand for persisted state
- Vitest and Playwright for tests

The interface is available in English, Arabic and Persian, with right-to-left layout for
Arabic and Persian.
