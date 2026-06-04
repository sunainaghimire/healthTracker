# Changelog

All notable changes to HealthTracker. Versions follow semantic versioning once releases begin.

## Unreleased

### Added

- Water log: quick-add buttons, a custom amount, and a 5 second undo.
- Today's entries list; tap an entry to change or delete it.
- Editable daily goal (default 2,000 ml).
- Units: show water in ml or fl oz. Amounts are always stored in ml and rounded only for display.
- Entries, goal and unit choice are saved on the device in SQLite, with versioned migrations.
- History tab: the last 7 or 30 days as bars with a goal line, a text summary for screen readers, and a day list.
- Day detail: tap a day in History to change or delete its entries.
- Optional hourly reminder as an in-app alert (off by default, shown only while the app is open).
- Loading and error states with a retry on every screen.
- GitHub Actions: CI (lint, typecheck, tests, audit) and an iOS simulator build with screenshots and a recorded
  walkthrough video (driven by a Maestro flow in `e2e/`), each with branch toggles.
- Pull request template.

### Fixed

- Home and History move to the new day at midnight and when the app returns to the foreground.
- iOS VoiceOver now announces that water was added and that undo is available.

### Not yet

- Local notifications for reminders, and adding an entry to a past day.
- Verification on a physical device or simulator.
