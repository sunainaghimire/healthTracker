# Reminders: feature breakdown

Source: `CLAUDE.md` and `CONTEXT.md` (sections 3, 6, 10, 11, 14).

## 1. Behavior

- **Local notifications only.** Off by default; offered during onboarding and in Settings.
- **Types:**
  - Water: repeating at an interval between a user-set start and end time.
  - Weigh-in: chosen weekdays at a chosen time.
  - Bedtime: a chosen time.
- **Limits:** at most 8 reminders per day. Respect system Do Not Disturb.
- **Permission:** request notification permission only when the user enables a reminder. The app works fully if denied.
- **Copy:** friendly and neutral, for example "Time for a glass of water?" Never guilt ("You missed your goal").
- **Deep links:** tapping a water reminder opens the water quick-add; other types open the relevant add flow.
- **Rescheduling:** cancel and reschedule whenever settings change, and cancel all when data is deleted.

## 2. Data

- **Settings (key-value):** `remindersEnabled`, `reminderTimes`, plus per-type config (water start, end and interval;
  weigh-in weekdays and time; bedtime time).
- Stored in preferences (non-sensitive). No health values are stored in notifications.

## 3. Layers

| Layer      | Location                        | Job                                                         |
|------------|---------------------------------|-------------------------------------------------------------|
| Schema     | `features/reminders/schema.ts`  | Validation of times, weekdays, interval; max 8 per day      |
| Service    | `features/reminders/services/`  | Pure rules: build the schedule, cap at 8                    |
| Adapter    | `features/reminders/services/`  | `expo-notifications` wrapper behind an interface            |
| Hooks      | `features/reminders/hooks/`     | `useReminders`, `useNotificationPermission`                 |
| Components | `features/reminders/components/`| Settings rows, time pickers, weekday picker                 |
| Routes     | `app/`                          | Notification response handler maps to deep links            |

## 4. Screens and states

- **Settings, Reminders:** a toggle and config per type.
- **Permission explanation:** shown before the system dialog; a denied state explains how to enable later, without
  nagging.
- **Every screen:** loading and error states; empty state is the default (all off).

## 5. Edge cases

- Permission denied or revoked later in system settings (show a calm status, keep config)
- Water interval that would exceed 8 reminders a day (cap and tell the user)
- End time earlier than start time
- Timezone change or daylight saving (schedule in local time)
- Time format follows device (12h or 24h)
- Delete all data cancels every scheduled notification
- Android notification channels and exact alarm limits; iOS 64 pending notification cap
- Tapping a notification when the app is killed (cold start deep link)

## 6. Accessibility and privacy

- Accessible time and weekday pickers on both platforms, 44×44 pt targets, labels and roles, light and dark mode.
- All notification copy through i18n. No health values in notification text.

## 7. Tests

- **Unit:** schedule building, 8 per day cap, start/end validation, DST handling.
- **Component:** enabling asks for permission only then, denied state, config changes reschedule (adapter mocked).
- **E2E (Maestro):** enable a reminder, permission denied path, deep link opens quick-add.

## 8. Build order and status

| # | Step                                  | Status      |
|---|---------------------------------------|-------------|
| 1 | Schema and schedule service           | Not started |
| 2 | Notifications adapter and mock        | Not started |
| 3 | Permission hook                       | Not started |
| 4 | Settings UI                           | Not started |
| 5 | Deep link handling                    | Not started |
| 6 | Cancel on delete-all                  | Depends on `settings` |

Note: the `feature/water-log` branch has only an in-app water alert; local notifications are not started.

## 9. Open questions

- Default water interval, start and end times? (The in-app alert is fixed at one hour.)
- Is the 8 per day cap per type or across all types?
- Does a reminder get suppressed if the goal is already reached? (Helps stay "calm, not pushy".)
- Which `expo-notifications` version is Expo-compatible with this project? The project is currently a bare React Native
  app, not Expo; confirm before adding a dependency.
