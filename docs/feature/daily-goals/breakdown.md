# Daily goals: feature breakdown

Source: `CLAUDE.md` and `CONTEXT.md` (sections 3, 4, 5, 6, 7, 8, 11).

## 1. Behavior

- **Per-metric target:** water, steps, sleep have a default goal. Weight has an optional target. Mood has no goal.
- **Defaults:** water 2,000 ml, steps 8,000, sleep 480 min. They are editable starting suggestions, never medical
  recommendations, and copy must not imply otherwise.
- **Edit:** Settings, Goals, change a value. Home reflects it instantly.
- **Validation:** a goal must be positive and sit inside a sensible bound for its metric. Out-of-range values are
  rejected with a friendly message and not stored.
- **Progress:** capped visually at 100%, but the real value is still shown.
- **Units:** the editor shows the user's unit system (ml / fl oz, kg / lb). Storage is canonical.

## 2. Data

- **Goal:** `type` (metric), `target` (canonical unit), `updatedAt`. One row per metric.
- **Defaults:** constants in `config`, written on first launch or resolved when no row exists.
- **Units:** target stored in ml, count, minutes, kg. Converted at display only.

## 3. Layers

| Layer      | Location                     | Job                                                        |
|------------|------------------------------|------------------------------------------------------------|
| Schema     | `features/goals/schema.ts`   | Validation per metric, inferred types                      |
| Repository | `db/`                        | `getGoals`, `setGoal`                                      |
| Service    | `features/goals/services/`   | Pure rules: defaults, bounds, progress ratio and cap       |
| Hooks      | `features/goals/hooks/`      | `useGoals`, `useGoalProgress`                              |
| Components | `features/goals/components/` | `GoalRow`, goal editor dialog                              |
| Units      | `lib/units`                  | Display conversion                                         |
| Routes     | `app/`                       | Thin composition only                                      |

## 4. Screens and states

- **Settings, Goals:** one row per metric with the current target; tap to edit.
- **Edit dialog:** numeric input, unit label, save, reset to default.
- **Every screen:** loading, empty (defaults shown), and error states.

## 5. Edge cases

- Switching unit systems with existing goals (never store converted values)
- Goal changed mid-day (Home updates immediately; History uses the current goal)
- Goal of zero or very large values
- Weight target left unset
- App killed mid-write

## 6. Accessibility and privacy

- 44×44 pt touch targets, labels and roles, font scaling, light and dark mode.
- All strings through i18n. No guilt copy when a goal is missed.
- Goals are stored locally only.

## 7. Tests

- **Unit:** defaults, per-metric bounds, progress ratio and cap, unit round trips.
- **Component:** editing a goal updates Home, invalid value shows an error, reset restores the default.
- **E2E (Maestro):** change a goal in Settings and see Home reflect it.

## 8. Build order and status

| # | Step                          | Status      |
|---|-------------------------------|-------------|
| 1 | Types, defaults, bounds       | Done (bounds stay with each metric feature) |
| 2 | Repository and migration      | Done (reuses each metric repository and the `goals` table; no migration) |
| 3 | Progress service              | Reused: each card already caps progress at 100% |
| 4 | Hooks                         | Done (`useGoals`, `useGoalDialog`) |
| 5 | Settings goals UI and dialog  | Done |

Note: the `feature/water-log` branch already implements an editable water goal; reconcile with it before starting.

## 9. Open questions

- What are the allowed bounds for each goal? (The water-log breakdown assumes 250 to 10,000 ml; not in the spec.)
- Should History show the goal that applied on each past day, or only the current goal?
- Should the weight target be shown on Home progress, given weight change is meant to stay neutral?

## 10. Implemented so far

- A Goals section at the top of Settings with one row each for water, steps and sleep. Each row shows the current goal
  in the chosen unit (ml or fl oz, steps, hours and minutes), an Edit button and, when the goal differs from the starting
  suggestion, a Reset button.
- Editing reuses each metric's own dialog and bounds (water 250 to 10,000 ml, steps 500 to 100,000, sleep 60 to 1,440
  minutes), so a goal cannot be saved that the Home card would reject. Out-of-range values show the friendly message and
  are not stored.
- Goals are stored where each metric already keeps them (the `goals` table, canonical units), so switching units never
  changes stored values. "Reset" writes the suggestion (2,000 ml, 8,000 steps, 480 minutes) back.
- Home picks up a changed goal when its tab is shown again, and Settings refreshes after goals are edited on Home.
- Copy calls the values starting suggestions and says they are not medical advice. No guilt wording.

## 11. Remaining work

- **Weight target:** optional, not built. The open question about showing it on Home (weight is meant to stay neutral)
  is still open.
- **Mood:** has no goal, by design.
- **History:** it uses the current goal, not the goal that applied on each past day (open question).
- **Reset writes the suggestion** instead of removing the row. If "no custom goal" must be distinguishable later, add a
  delete method to the repositories.
- **Tests:** none written on request. Needed: bounds per metric, reset, editing a goal updates Home, invalid value
  error, unit round trip, and the Maestro flow.
