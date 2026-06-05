# Home dashboard: feature breakdown

Source: `CLAUDE.md` and `CONTEXT.md` (sections 1, 3, 6, 7, 13, 14).

## 1. Behavior

- **Purpose:** today at a glance, with logging reachable in at most 3 taps.
- **Content:** today's date, a progress card per metric (water, steps, weight, sleep), a mood selector, and quick-add
  actions.
- **Progress:** capped visually at 100%, real value still shown. Weight shows the latest value and a neutral trend.
- **Instant updates:** logging, undo, and goal changes are reflected immediately.
- **Undo:** after a quick-add, a snackbar offers undo for a few seconds.
- **Midnight rollover:** Home refreshes to the new day when the app is open across midnight.
- **Tone:** calm. No streaks, no guilt, no pressure.

## 2. Data

- Reads the daily summary for today's `localDate` and the goals. Writes only through the metric features.
- **Daily summary:** aggregated entries for one local day (see `getDailySummary`).

## 3. Layers

| Layer      | Location                       | Job                                                        |
|------------|--------------------------------|------------------------------------------------------------|
| Repository | `db/`                          | `getDailySummary(localDate)`, `getGoals`                   |
| Hooks      | `features/entries/hooks/`      | `useDailySummary`, `useToday` (handles midnight rollover)  |
| Components | `features/entries/components/` | Metric cards, `MoodSelector`, `UndoSnackbar`               |
| Shared UI  | `components/`                  | `Card`, `ProgressBar`, `Text`                              |
| Routes     | `app/(tabs)/index.tsx`         | Composes screens only                                      |

## 4. Screens and states

- **Home tab:** date header, cards, quick-add, mood selector.
- **Loading:** skeleton cards. **Empty:** friendly hints, for example "No water logged yet. Tap + to add your first
  glass." **Error:** message with a retry action.
- **First launch:** empty-state hints after onboarding.

## 5. Edge cases

- Midnight rollover while the app is open
- Timezone change or travel mid-day; daylight saving
- Health sync finishing while Home is visible (cards update without a flash)
- Health permission denied: manual entry still works, no nagging
- Large font sizes (cards must not clip)
- Entries logged elsewhere (Day Detail edits) must refresh Home

## 6. Accessibility and privacy

- Each card is one accessible element with a summary label (metric, value, goal, percent).
- Progress is never conveyed by color alone. 44×44 pt targets, font scaling, light and dark mode.
- All strings through i18n. No health values in logs.

## 7. Tests

- **Component:** cards render summaries, quick-add updates progress, empty and error states, midnight rollover refresh.
- **E2E (Maestro):** first launch to Home, log from Home, see progress change.

## 8. Build order and status

| # | Step                               | Status      |
|---|------------------------------------|-------------|
| 1 | Theme and shared UI (Card, Progress) | ProgressBar done; Card not extracted |
| 2 | `useDailySummary` and `useToday`   | `useToday` exists (`useCurrentLocalDate`); per-metric hooks instead of a summary |
| 3 | Metric cards (as each metric lands)| Water and steps done; weight and sleep wait on their features |
| 4 | Mood selector and undo snackbar    | Undo snackbar done (water); mood selector waits on `mood-log` |
| 5 | Loading, empty, error states       | Done, except skeleton cards (plain loading text) |

Note: the `feature/water-log` branch already has a Home water card; reuse its patterns.

## 9. Open questions

- What order do the cards appear in, and can the user reorder or hide metrics?
- Is weight shown on Home when the user has never logged it?
- Design files are not linked yet (CONTEXT.md lists the Figma link as unknown).

## 10. Implemented so far

- Date header under "Today" (`formatLongDate`), shared `ProgressBar` used by the water and steps cards.
- Card order is fixed: water, then steps. No reorder or hide yet (open question above).
- Home refreshes quietly when its tab is shown again (`useRefreshWhenActive`), so edits made in History appear without a
  loading flash. A failed refresh keeps the data on screen.
- Midnight rollover and returning to the foreground are handled by `useCurrentLocalDate`.

## 11. Remaining work

- Weight and sleep cards, and the mood selector, once those features exist.
- Skeleton loading cards instead of the plain loading text, and a shared `Card` component.
- Refresh Home when health sync finishes (needs `health-sync`).
- Large-font check on a device, and the tests listed in section 7 (none written on request).
