# Settings, export and delete: feature breakdown

Source: `CLAUDE.md` and `CONTEXT.md` (sections 3, 5, 6, 7, 9, 10, 11, 12).

## 1. Behavior

- **Sections:** Goals, Units, Reminders, Theme, Health sync, Export, Delete all data, Privacy policy, About.
- **Units:** metric or imperial (kg / lb, ml / fl oz). Defaults come from device locale; the user can override.
- **Theme:** light, dark, or system.
- **Export:** a complete copy of the user's data as JSON or CSV, delivered through the share sheet.
- **Delete all data:** needs an explicit or typed confirmation. Wipes the database, resets settings, and cancels all
  reminders. Permanent and immediate.
- **About:** includes the required disclaimer: "HealthTracker is for general wellness and does not provide medical
  advice. Talk to a healthcare professional about your health."
- **Privacy policy:** link to the hosted URL.

## 2. Data

- **Settings (key-value):** `unitSystem`, `weekStart`, `theme`, `remindersEnabled`, `reminderTimes`,
  `onboardingCompleted`, `lastSyncAt`.
- Preferences in AsyncStorage (non-sensitive only). Entries and goals in SQLite.
- **Export format:** every entry with all fields, plus goals and settings; schema-versioned.

## 3. Layers

| Layer      | Location                       | Job                                                          |
|------------|--------------------------------|--------------------------------------------------------------|
| Schema     | `features/settings/schema.ts`  | Validation of stored settings (zod at the storage boundary)  |
| Repository | `db/`                          | `exportAll`, `deleteAll` (one transaction)                   |
| Service    | `features/settings/services/`  | Pure rules: JSON and CSV serialization, locale defaults      |
| Hooks      | `features/settings/hooks/`     | `useSettings`, `useExportData`, `useDeleteAllData`           |
| Store      | `features/settings/store.ts`   | UI and session state only                                    |
| Components | `features/settings/components/`| Settings rows, confirm dialog                                |
| Units      | `lib/units`                    | Locale default detection                                     |
| Routes     | `app/(tabs)/settings.tsx`      | Thin composition only                                        |

## 4. Screens and states

- **Settings tab:** grouped list of the sections above.
- **Export:** format choice, then share sheet; progress and error states.
- **Delete all:** confirmation dialog, progress, success, error.
- **Every screen:** loading, empty, and error states.

## 5. Edge cases

- Switching unit systems with existing data (display only)
- Export of a very large history (stream or chunk; do not block the UI)
- CSV escaping of mood notes (commas, quotes, newlines)
- Delete interrupted or storage full (atomic; leave a consistent state)
- Delete also cancels reminders and clears `lastSyncAt`
- Locale with a different week start or number format
- Share sheet cancelled by the user (not an error)

## 6. Accessibility and privacy

- 44×44 pt targets, labels and roles, font scaling, light and dark mode, destructive action clearly labeled.
- All strings through i18n. Exported files are written to a temp location and removed after sharing.
- Never log exported data or settings that contain health values.

## 7. Tests

- **Unit:** JSON and CSV serialization (including escaping), locale defaults, settings schema.
- **Component:** unit switch re-renders values, delete needs confirmation, export shows errors.
- **E2E (Maestro):** change units, export, delete all and return to the empty state.

## 8. Build order and status

| # | Step                                     | Status      |
|---|------------------------------------------|-------------|
| 1 | Settings schema, defaults, persistence   | Done (theme and units in the `settings` table; no zod or AsyncStorage) |
| 2 | Units and theme settings                 | Done |
| 3 | Export service and share sheet           | Done (text via the built-in share sheet) |
| 4 | Delete all data                          | Done, except cancelling reminders |
| 5 | About, disclaimer, privacy link          | Disclaimer done; link hidden until a URL is set |
| 6 | Entry points to Goals, Reminders, Health sync | Depends on those features |

Note: the `feature/water-log` branch has unit and goal settings for water only.

## 9. Open questions

- Hosted privacy policy URL (CONTEXT.md lists it as unknown).
- Which share and file libraries are acceptable? (Each is a new dependency; check maintenance and compatibility first.)
- Should Export include a re-import path later? It affects the export schema versioning.
- Expected behavior when restoring from device backup or moving to a new phone (CONTEXT.md says to confirm).

## 10. Implemented so far

- Settings tab with Units, Theme (system, light, dark), Export, Delete all data and About sections.
- Export sends the text through React Native's built-in share sheet, so no new dependency and no file is written (nothing
  to clean up). JSON holds entries, goals and settings with `schemaVersion` 1; CSV holds entries only, with commas, quotes
  and line breaks escaped.
- Delete all runs in one transaction (entries, goals, settings), needs the typed word DELETE, resets the theme and units
  to the device defaults, and Home and History refresh when shown again.
- Theme choice is applied app-wide, including the navigation bar and status bar.

## 11. Remaining work

- **Reminders:** the water reminder switch lives on Home and is in-memory only, so "delete cancels reminders" is not
  wired yet. Move it into settings with `reminders`.
- **Goals, Health sync, week start:** entry points wait on `daily-goals` and `health-sync`.
- **Privacy policy:** set `PRIVACY_POLICY_URL` in `features/settings/constants.ts` once the hosted URL exists.
- **Large exports:** the whole history is built as one string. If this gets slow with years of data, chunk it or write a
  file with a file library (needs a dependency decision).
- **Open questions:** re-import path, and restore from device backup, are still unanswered.
- **Tests:** none written on request. Needed: JSON and CSV serialization (including escaping), delete needs the typed
  word, unit and theme switches, export error state.
