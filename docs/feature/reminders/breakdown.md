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
| 1 | Schema and schedule service           | Done (`reminderSchedule`, 8 a day cap across all types) |
| 2 | Notifications adapter and mock        | Done (`expo-notifications` adapter, fake for tests) |
| 3 | Permission hook                       | Done (inside `useReminders`: explain, then ask only on enabling) |
| 4 | Settings UI                           | Done (whole-hour steppers, no minute picker) |
| 5 | Deep link handling                    | Not started |
| 6 | Cancel on delete-all                  | Done |

Note: the `feature/water-log` branch has only an in-app water alert; local notifications are not started.

## 9. Open questions

- Default water interval, start and end times? (The in-app alert is fixed at one hour.)
- Is the 8 per day cap per type or across all types?
- Does a reminder get suppressed if the goal is already reached? (Helps stay "calm, not pushy".)
- Which `expo-notifications` version is Expo-compatible with this project? The project is currently a bare React Native
  app, not Expo; confirm before adding a dependency.

## 10. Implemented so far

- **Library:** `expo-notifications` (Expo SDK 58, which pins React Native 0.88.1 like this app). Expo modules were
  added to the bare project with Expo's installer. The notifications module is loaded on first use, so importing the
  app never touches the native module (tests, web).
- **Settings, Reminders:** a switch and settings for water (start hour, end hour, interval in hours), weigh-in
  (weekdays and an hour) and bedtime (an hour). Everything is off by default. Times are whole hours set with plus and
  minus buttons, which also work as screen reader adjustable controls.
- **Limit:** at most 8 reminders a day across all types (a decision for the open question). When water would push a
  day over, the earlier water hours are kept and the screen says some were left out.
- **Permission:** an explanation first, then the system dialog, only when the user switches something on. If it is
  denied the switch stays off, the choices are kept and a calm note explains how to allow it later.
- **Storage and scheduling:** the settings are saved as one JSON value in the settings table. Every change rewrites
  the full set of scheduled notifications with stable ids, so a reschedule never duplicates one. A damaged saved value
  falls back to the defaults.
- **Delete all data** cancels every scheduled notification.
- Notification text is friendly and neutral and never contains health values.
- Defaults (placeholders to confirm): water every 2 hours from 9 to 20, weigh-in Monday at 8, bedtime at 22.

## 11. Remaining work

- **Deep links:** tapping a reminder should open the matching add flow (water quick-add), including a cold start.
- **Minutes and a time picker:** only whole hours today. Skipping a water reminder when the goal is already reached is
  still an open question.
- **Native builds not verified:** the Android and iOS projects were changed for Expo modules and could not be built here
  (no Xcode or Gradle run). iOS needs a build to confirm the scene delegate setup, and the first run on a device will
  show the permission dialog. Android 13 and later also need the notification permission declared (Expo's plugin adds
  it when the app is prebuilt; check the manifest).
- **Water reminder on Home:** the older in-app alert and its Home switch still exist next to these notifications.
- **Platform limits:** iOS keeps at most 64 pending notifications (this uses at most 8 plus 7 weekly), Android may delay
  inexact alarms.
- **Tests:** none written on request. Needed: schedule building and the 8 a day cap, start before end, permission only
  on enabling, denied state, reschedule on change, cancel on delete-all.
