# Mood log: feature breakdown

Source: `CLAUDE.md` and `CONTEXT.md` (sections 3, 4, 8, 11, 13).

## 1. Behavior

- **Entry:** a 5-point scale (integer 1–5) with an optional short note.
- **Valid range:** 1–5. The note is at most 280 characters. Anything outside that is rejected with a friendly message
  and not stored.
- **Daily value:** one mood per day, the latest wins.
- **Goal:** none.
- **Speed rule:** logging takes under 10 seconds and at most 3 taps. The mood selector sits directly on Home.
- **Edit and delete:** from Day Detail. Deletes are permanent.
- **Privacy:** notes are private, never analyzed, and never leave the device.
- **Tone:** no interpretation of mood, no advice, no "you seem low" messaging.

## 2. Data

- **Entry fields:** `type: 'mood'`, `value` (1–5), `note` (string or null, mood only), `recordedAt` (UTC ISO),
  `localDate`, `timezone`, `source: 'manual'`, client-generated `id`, `createdAt`, `updatedAt`.
- **Goal:** none.
- **Units:** unitless integer.

## 3. Layers

| Layer      | Location                       | Job                                                          |
|------------|--------------------------------|--------------------------------------------------------------|
| Schema     | `features/entries/schema.ts`   | Validation: 1–5 integer, note length 280                     |
| Repository | `db/`                          | Entry CRUD, `getDailySummary` (latest wins)                  |
| Service    | `features/entries/services/`   | Pure rules: latest-of-day                                    |
| Hooks      | `features/entries/hooks/`      | `useMoodLog`                                                 |
| Components | `features/entries/components/` | `MoodSelector`, note field in the add/edit modal             |
| Routes     | `app/`                         | Thin composition only                                        |

## 4. Screens and states

- **Home:** mood selector with five options. Tapping one saves; the note is optional and added afterwards.
- **Add/Edit modal:** mood selection, note field with a character counter, save, delete when editing.
- **History:** a per-day view of the mood value (chart or list) with a text alternative.
- **Every screen:** loading, empty, and error states.

## 5. Edge cases

- Changing mood several times in a day (latest wins, no duplicates shown)
- Note at exactly 280 characters; pasted text over the limit
- Mood logged for a past day
- Timezone change or daylight saving
- Midnight rollover while the app is open
- Export must include notes; they must be removed by Delete all data
- App killed mid-write; storage full

## 6. Accessibility and privacy

- Each mood option has a text label and a distinct shape or icon, never color alone.
- 44×44 pt touch targets, labels, roles and selected state, font scaling, light and dark mode.
- All strings through i18n.
- Never log mood values or note text, and never send them to crash reports or analytics.

## 7. Tests

- **Unit:** 1–5 bounds, note length bounds, latest-of-day.
- **Component:** tapping a mood saves and shows the selected state, note over 280 is blocked, screen reader announces
  the state.
- **E2E (Maestro):** log mood with a note, see it in History.

## 8. Build order and status

| # | Step                                 | Status      |
|---|--------------------------------------|-------------|
| 1 | Types, constants, validation service | Done |
| 2 | Repository (shared with entries)     | Done |
| 3 | Hook                                 | Done |
| 4 | Home mood selector                   | Done |
| 5 | Note field in add/edit modal         | Partly: inline note field on Home, no modal |
| 6 | History view and Day Detail          | Not started |

## 9. Open questions

- What are the labels and icons for the five levels? (Needs design approval.)
- Does tapping a mood on Home save immediately, or open the modal so a note can be added first?
- How is mood shown in History: line chart, or a per-day list of faces? (A line chart implies a "better/worse"
  reading, which conflicts with the neutral tone.)

## 10. Implemented so far

- Home mood section: a five-option selector (1 to 5) where one tap saves the day's mood. The chosen option is marked by
  a check, fill and thicker border, not by color alone, with radio roles and labels such as "Good, 4 of 5".
- One mood per day (the latest wins). An optional note of up to 280 characters, saved with a separate "Save note" step;
  changing the mood keeps the note. A "Clear mood" button removes the day's entry. Notes are never logged.
- The option names (Very low, Low, Okay, Good, Very good) and the digit marks are placeholders until design approves them.

## 11. Remaining work

- Icons and approved labels, an add/edit modal, editing or deleting a past day's mood.
- History view and Day Detail (step 6).
- Tests: none written on request.
