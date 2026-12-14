# 20. Languages

**Status:** DONE

## Description

Play the whole game in Russian as well as English. Every word the player reads — screens, dialogs, reports, events, advisor lines, the intro story, unit and gem descriptions, and the names of houses, provinces and places — comes in both languages, and the player picks one.

English stays the source language. Russian is the first translation; the design must let a third language arrive as a new catalog and nothing else.

## Glossary

| Term | Meaning |
|---|---|
| Language | A language the game can be played in: English or Russian. One is active at a time. |
| Catalog | Every piece of text the game shows, written out for one language. English is the reference catalog; every other catalog must cover the same entries. |
| Message | One entry in a catalog. A plain message is fixed text ("Skip Turn"); a parameterised message is built from game facts ("Attack 2: Rimewatch", "Stormmere released Avar") and can reorder or inflect them as its language needs. |
| Name | What the player reads for a person, house, province, gem, guardian, unit, battlefield or artifact. The game keeps a stable identity for each and looks the name up in the active catalog. |
| Plural form | The word form a number takes: English has two (1 day, 2 days), Russian three for whole numbers (1 день, 2 дня, 5 дней). |

## Functionality

- Choose the language in Options at any time — on the title screen or mid-campaign: **English** or **Русский**. The choice applies to every screen at once, loses nothing, and is remembered in this browser like the sound settings ([18](./18-options-and-settings.md)).
- On a first visit with nothing remembered, follow the browser: Russian when the browser prefers Russian, English otherwise. Once the player picks a language in Options, that choice wins from then on.
- Translate all player-facing text, including generated sentences (reports, announcements, prompts) with correct plural forms and word order.
- Translate names by meaning where a name has one — houses, provinces, gems, guardians, units, battlefields, artifacts (for example Stormmere → Штормозерье, Wintercairn → Зимний Курган). Personal names carry no meaning and are transliterated (Avar → Авар, Darian → Дариан).
- A save made in one language loads in the other: saves store identities, never text.
- Keep the game's look in Russian: the EB Garamond face, its small caps and its italic, for Cyrillic as for Latin.

## UI

Options gains one row above Play intro:

```text
┌─ Options ───────────────────────────────────┐
│  All sounds                             [■] │
│  ─────────────────────────────────────────  │
│  [■] Music                            60%   │
│  ━━━━━━━━━━━━━━━━━━━━●─────────────────     │
│  [■] Sound effects                   100%   │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━●    │
│  ─────────────────────────────────────────  │
│  Language           [ English ][ Русский ]  │
│  Play intro                             [ ] │
│                                   [ Back ]  │
└─────────────────────────────────────────────┘
```

Each language is a button labelled in its own name — English, Русский — so a player who cannot read the current language can still find theirs. Two buttons beat a dropdown for two languages: both choices are visible and one click applies.

## Research

### Where text is produced today

- **UI templates and views** (~56 views): button labels, headings, prompts, and generated sentences. Announcements, the battle report and the battle screen build the most sentences.
- **Config**: advisor lines, province event names and descriptions, gem, guardian and unit descriptions, battlefield names, artifacts.
- **Scenario data**: names of houses, provinces and generals, used both as display text and as identities in saves.
- **The domain** produces facts (events, reports, outcomes), not sentences. That stays true: translation happens where text is shown.

### Library or our own

- **i18next / FormatJS.** Mature, ICU message syntax, plurals handled. But messages become strings parsed at runtime, keys are untyped, and a missing Russian entry is found by playing, not by the compiler. It is also a sizeable dependency for two languages.
- **Our own typed catalogs.** The English catalog is a TypeScript object; its type is the contract every other catalog must satisfy, so a missing or misshaped Russian entry fails `tsc`. Parameterised messages are functions, so Russian can reorder words and choose case and plural freely. Plural forms come from the platform (`Intl.PluralRules`), numbers from `Intl.NumberFormat`. **Chosen.**

### Names and game text

Names are identities: a save stores "Stormmere", a general is found by "Voric". Translating them in place would break saves and comparisons, so the game data keeps them as they are, and what a player reads comes from the catalog. Each catalog has a `game` section that maps every identity to its display name, grouped by kind (provinces, houses, people, units, gems, artifacts, commands); the English one maps each identity to itself, which leaves room for an English display name to differ from its identity later.

Everything else the data used to carry as text — unit and guardian descriptions, event names and texts, advisor titles, sayings, farewells and lines, scenario names and blurbs — lives only in the catalogs, keyed by the same identities (events by id, scenarios by number). The game data holds no prose at all. Because the Russian `game` section must match the English shape, `tsc` catches a missing translation, and rewording English never orphans one. A test checks that every identity the data uses has an English display name.

### Russian grammar in generated sentences

- **Plural forms** come from `Intl.PluralRules('ru')` (one / few / many / other).
- **Case.** Names inside sentences need cases Russian nouns change for ("освободил Авара", "земли Штормозерья"). Two ways: decline every name in every case, or write Russian templates so that names stand in the nominative. Declension tables for ~250 names are large and error-prone. **Chosen: nominative-first templates.** A name stands as the subject, after a colon, or in apposition after a generic noun, where Russian keeps it in the nominative: «дом Штормозерье», «провинция Зимний Курган», «из дома Ольхорад».
- **Gender.** Past-tense verbs agree with the subject's gender ("освободил / освободила"), and the data has no gender for generals. Russian templates avoid a gendered past tense with a person as subject; a house as subject goes through «дом X», so the verb agrees with «дом».

### Switching language

The player can switch at any time from Options, on the title screen or mid-campaign, and loses nothing.

- **Reload the app.** Simple, but mid-campaign it would lose unsaved progress. Rejected.
- **Re-render every view in place.** Most views write text once at mount and then update parts in place, so each would need a "redraw text" path. Large and easy to miss a spot.
- **Rebuild the screens from game state.** Loading a save already tears down and rebuilds the strategy screen from the world. Switching language takes the same path with the current world instead of a loaded one: nothing is serialised, nothing is lost, and every view is mounted fresh in the new language. The title screen simply re-renders. **Chosen.** A fresh engine can only pick up at the start of the player's own turn, so in a campaign the language row is open exactly when saving is: during a computer turn, an open report or a pending decision its buttons are disabled.

### Fonts

The self-hosted EB Garamond subset is Latin only. Cyrillic is a separate subset (about 25 KB per style) with its own `unicode-range`, so an English player never downloads it. EB Garamond's Cyrillic has a true italic but no small caps: Russian labels set in small caps fall back to the browser's scaled capitals, as Latin did before the typography pass.

### Length

Russian runs about 20–30% longer. The places that will not stretch: command tile labels (Дипломатия, Передвижение), battle bar buttons, the save-slot row, the plaque. Each gets a check in the browser and a shorter Russian wording where needed, not a smaller font.

### Loading

English is the reference catalog: it ships in the game bundle and every other catalog is checked against its shape. Russian is a separate chunk (about 17 KB gzipped) fetched only when a player chooses it or the browser prefers it, before the first screen renders, so an English player never downloads it and a Russian player never sees English flash by.

## Overview

- **Language setting** — read and remembered like the sound settings; decides the active language at launch.
- **Catalogs** — `en` (reference, typed) and `ru`, each with UI messages, generated sentences, and name tables.
- **Translator** — the one object views ask for text: messages by key, names by identity, plurals and numbers by locale.
- **Views** — replace literal text with translator lookups; no view builds a sentence by concatenating translated pieces.

## Phases

1. **Plumbing.** Language setting, translator, typed English catalog, Options row, Cyrillic font subset. English output byte-for-byte unchanged.
2. **UI text.** Move every literal in views into the catalog; translate to Russian.
3. **Generated sentences.** Announcements, battle report, battle screen prompts, command prompts — rewritten as parameterised messages with plurals.
4. **Game text.** Advisor lines, events, gem/unit/artifact descriptions, intro story.
5. **Names.** Translated name tables for houses, provinces, gems, guardians, units, battlefields, artifacts; transliteration for people.
6. **Fit.** Browser pass over every screen in Russian for overflow and wording.

## Names inside story texts

Scenario blurbs, the prologue and a few events mention lords and houses. They name them by identity in braces, `{Avar} of {Alderwyn}`, and the game fills in each name's current translation when it shows the text, so renaming a house or a person changes every text at once. Russian marks the case where a name's form changes, `предал {Avar:acc}`, and declines one-word names by their ending (`src/lib/string/declineRu.ts`); houses always stand after «дом», where the name keeps its nominative. Lower-case slots such as `{lord}` are not names and are filled by their own code. A test checks that every token names a real identity and that the Russian names no one the English does not.

## Decisions

- **Names by meaning** are drafted with the translation and reviewed side by side with English, together with every other phrase.
- **Register.** Russian keeps the light archaic tone of the English in prompts and narration («Кому править?»), but buttons stay short and plain: Yea / Nay are «Да» / «Нет».

## Tests

- **Catalog completeness.** Every Russian entry exists and matches the English shape — enforced by `tsc`.
- **Plurals.** Russian messages pick one / few / many correctly for 1, 2, 5, 11, 21, 22, 25.
- **Default.** No stored choice + Russian browser → Russian; any other browser → English.
- **Remembered.** Choose Russian, reload, Russian.
- **Saves.** A save made in English loads in Russian with every name translated, and back.
- **English unchanged.** With English active, screen text matches today's.
