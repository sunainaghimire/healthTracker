# Steps log: feature breakdown

Source: `CLAUDE.md` and `CONTEXT.md` (sections 3, 4, 8, 9, 14).

## 1. Behavior

- **Entry:** manual entry, or imported from HealthKit / Health Connect (see `health-sync`).
- **Valid range:** 0–100,000 per day. Anything outside that is rejected with a friendly message and not stored.
- **Daily value:** one total per day, not a sum of taps.
- **Source precedence:** an imported total wins unless the user edits that day. A manual edit replaces the imported
  total for that day only.
- **Goal:** default 8,000 steps, user editable. Progress is capped visually at 100%, but the real value is still shown.
- **Speed rule:** logging takes under 10 seconds and at most 3 taps.
- **Edit and delete:** from Day Detail. Deletes are permanent.
- **Labels:** imported values show their source in the UI.

## 2. Data

- **Entry fields:** `type: 'steps'`, `value` (count), `recordedAt` (UTC ISO), `localDate`, `timezone`,
  `source: 'manual' | 'healthkit' | 'health_connect'`, `externalId` (imports), client-generated `id`, `createdAt`,
  `updatedAt`.
- **Goal:** one row of type `steps` with a `target` in steps.
- **Dedupe:** imported samples are unique on (`source`, `externalId`).
- **Units:** count only. No conversion.

## 3. Layers

| Layer      | Location                       | Job                                                          |
|------------|--------------------------------|--------------------------------------------------------------|
| Schema     | `features/entries/schema.ts`   | Validation: 0–100,000, inferred types                        |
| Repository | `db/`                          | `addEntry`, `updateEntry`, `deleteEntry`, `getDailySummary`  |
| Service    | `features/entries/services/`   | Pure rules: manual-vs-imported precedence, cap progress      |
| Hooks      | `features/entries/hooks/`      | `useStepsLog`                                                |
| Components | `features/entries/components/` | `StepsCard`, shared add/edit modal                           |
| Import     | `features/health-sync/`        | Writes imported samples through the repository               |
| Routes     | `app/`                         | Thin composition only                                        |

## 4. Screens and states

- **Home:** steps progress card with an add action.
- **Add/Edit modal:** numeric input, time picker (defaults to now), save, delete when editing.
- **History:** weekly and monthly chart plus day list, with a text alternative.
- **Every screen:** loading, empty, and error states. Empty hint when nothing is logged and sync is off.

## 5. Edge cases

- Imported value arrives after the user already edited that day
- Duplicate imports from the health store
- Health permission revoked later in system settings (existing data stays, imports stop)
- Midnight rollover while the app is open
- Timezone change or daylight saving
- Years of history in charts (aggregate into daily/weekly buckets)
- App killed mid-write; storage full

## 6. Accessibility and privacy

- 44×44 pt touch targets, labels and roles, font scaling, no reliance on color alone, light and dark mode.
- All strings through i18n.
- Never log step values.
- Works fully with manual entry if health permission is denied.

## 7. Tests

- **Unit:** validation bounds, precedence rule (imported vs. edited), progress capping, dedupe.
- **Component:** manual entry updates progress, invalid value shows an error, imported label is shown.
- **E2E (Maestro):** log steps, see them in History; permission denied still allows manual entry.

## 8. Build order and status

| # | Step                                    | Status      |
|---|-----------------------------------------|-------------|
| 1 | Types, constants, validation service    | Done        |
| 2 | Repository (shared with entries)        | Done        |
| 3 | Precedence service (imported vs. edit)  | Done        |
| 4 | Hook and Home card                      | Done        |
| 5 | Add/Edit modal                          | Done (no time picker yet) |
| 6 | History chart and Day Detail            | Not started |
| 7 | Import from health store                | Done through `health-sync` (edited days are kept) |

## 9. Open questions

- How is "the user edits it" tracked? A flag on the entry, or a separate manual entry that overrides the imported one?
- Can a day have both a manual and an imported entry, or does the edit replace the imported row?
- Is the default goal of 8,000 final? (CONTEXT.md treats defaults as editable starting suggestions.)

## 10. Decisions (confirmed)

- A manual edit replaces the imported row for that day; a day never holds both.
- Goal default is 8,000, editable within 500 to 100,000 steps.
- `health-sync` must skip days the user has edited, or a re-import would overwrite the edit.

## 11. Remaining work

Done: build steps 1 to 5 (manual entry, goal, Home card, add/edit/delete dialog). Still to do:

- **Time picker (step 5):** the add/edit dialog has no time picker yet. A day is one total, so the time only sets
  `recordedAt`; decide whether it is worth showing at all.
- **History chart and Day Detail (step 6):** weekly and monthly chart plus day list for steps, with a text alternative,
  and editing or deleting a past day from Day Detail. `useStepsLog` already takes any `localDate`, so Day Detail can
  reuse it.
- **Import from the health store (step 7):** blocked on `health-sync`. It must skip days the user has edited (see
  section 10), dedupe on (`source`, `externalId`), and keep manual entry working when permission is denied. The SQLite
  repository stores `external_id` as NULL today, so imports need their own write path.
- **Midnight rollover and timezone change:** `useCurrentLocalDate` handles the rollover on Home; check the steps card
  after a timezone change.
- **Tests:** none written on request. Still needed: validation bounds, precedence, progress capping, dedupe, component
  tests, and the Maestro flow (log steps, see them in History; permission denied still allows manual entry).
