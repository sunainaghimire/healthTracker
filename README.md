# HealthTracker

A simple, private daily health tracker for iOS and Android.

> **Log fast. See progress. Keep your data yours.**

HealthTracker is for general wellness and does not provide medical advice. Talk to a healthcare professional about your
health.

Product facts live in [`CONTEXT.md`](CONTEXT.md) and engineering rules in [`CLAUDE.md`](CLAUDE.md).

## Status

Early development. Only the **water log** exists so far; steps, weight, sleep, mood and a settings screen are planned
(see `CONTEXT.md`). Nothing has been run on a physical device or simulator yet; it is tested with Jest only.

| Feature                  | State                                                                                  |
|--------------------------|----------------------------------------------------------------------------------------|
| Quick-add and custom     | Done: 250 / 500 ml (8 / 16 fl oz) buttons and a custom amount, with a 5 s undo        |
| Entries                  | Done: today's entries listed; tap one to change or delete it                           |
| Daily goal               | Done: editable, default 2,000 ml (allowed range 250 to 10,000 ml is an assumption)     |
| Units                    | Done: ml or fl oz, default from the device region, stored in ml                        |
| Persistence              | Done: on-device SQLite (op-sqlite) with versioned migrations                           |
| History                  | Done: Home and History tabs; last 7 or 30 days as bars, a text summary and a day list  |
| Midnight rollover        | Done: Home and History move to the new day, also when the app returns to the foreground |
| Reminder                 | In-app alert only: hourly, off by default, only while the app is open                  |
| Day detail               | Not started: past days cannot be edited yet                                            |
| Local notifications      | Not started                                                                            |

Details and build order: [`docs/feature/water-log/breakdown.md`](docs/feature/water-log/breakdown.md).

## Setup

Complete the React Native [environment setup](https://reactnative.dev/docs/set-up-your-environment) first. Node 22.11
or newer is required.

```sh
npm install
```

The app uses native modules (`@op-engineering/op-sqlite`, `react-native-screens`), so it needs a development build. It
cannot run in Expo Go. For iOS, install CocoaPods dependencies on first clone and after any native dependency change:

```sh
bundle install
bundle exec pod install --project-directory=ios
```

## Commands

```sh
npm start          # Metro dev server
npm run android    # build and run on Android emulator or device
npm run ios        # build and run on iOS simulator or device
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm test           # Jest
```

Before finishing any change, `lint`, `typecheck` and `test` must all pass.

### Set the git identity for this repository

`scripts/set-git-identity.js` sets `user.name` and `user.email` from a JSON file. It only changes this repository's
local git config, never the global one.

```sh
cp scripts/git-identity.example.json scripts/git-identity.json   # then edit name and email
node scripts/set-git-identity.js                                  # or pass a path to another .json file
```

`scripts/git-identity.json` is git-ignored so your details are never committed.

## Architecture

Feature-based layout. Logic lives in hooks and services; components only render.

```
App.tsx                      # providers: safe area, database gate, tabs
src/
├── navigation/              # bottom tabs (Home, History)
├── screens/                 # compose features into screens (Home, History, DatabaseGate)
├── components/              # shared presentational UI (ScreenMessage)
├── db/                      # SQLite client, migrations, repository implementation
├── features/
│   ├── entries/             # water logging
│   │   ├── components/      # WaterCard, EntryRow, AmountModal, UndoSnackbar
│   │   ├── hooks/           # useWaterLog, useWaterActions, useWaterDialog, useWaterReminder, ...
│   │   ├── services/        # pure rules: validation, totals, formatting, unit conversion for display
│   │   ├── repository.ts    # WaterRepository interface the hooks depend on
│   │   ├── testing/         # in-memory repository used by tests
│   │   └── index.ts         # public API; other code imports only from here
│   └── history/             # 7 and 30 day view
│       ├── components/      # HistoryChart, HistoryDayRow, PeriodToggle
│       ├── hooks/           # useWaterHistory
│       ├── services/        # pure rules: daily windows, average, best day, chart summary
│       └── index.ts
├── lib/                     # date, units, format, id, logger
├── theme/                   # light and dark palettes
└── i18n/                    # user-facing strings (English)
```

Data flow: screens call feature hooks, hooks depend on the `WaterRepository` interface, and `src/db` provides the
SQLite implementation. Tests use an in-memory repository, so no native database is needed.

Key rules:

- Measurements are stored in canonical units (water in ml); conversion happens only at display.
- Each entry records a UTC timestamp, the local calendar date and the timezone, so travel and daylight saving do not
  shift history.
- A day is the device's local calendar day.
- Water amounts outside 1 to 5,000 ml are rejected and not stored.
- Display rounds to the nearest 5 ml or 0.1 fl oz; stored values are never rounded.
- History shows rolling windows (the last 7 or 30 days ending today), so no week-start setting is needed.
- Writes go to SQLite first; the screen updates only after a save succeeds, and a failed save shows a message.
- Schema changes need a new migration in `src/db/migrations.ts`; never edit a shipped one.
- Health values are never logged.

## CI/CD

Two GitHub Actions workflows run on every push. Each can be switched on or off separately for `main` and for all other
(feature) branches with repository variables: Settings → Secrets and variables → Actions → Variables. Manual runs
("Run workflow") ignore the toggles.

| Workflow                          | What it does                                                    | Variable              | Default |
|-----------------------------------|-----------------------------------------------------------------|-----------------------|---------|
| `ci.yml`                          | Lint, typecheck, tests with coverage, `npm audit` (high severity) | `CI_ENABLED_MAIN`     | on; set `false` to turn off |
|                                   |                                                                 | `CI_ENABLED_FEATURE`  | on; set `false` to turn off |
| `ios-screenshots.yml`             | Builds the iOS simulator app on macOS and uploads screenshots   | `IOS_ENABLED_MAIN`    | on; set `false` to turn off |
|                                   |                                                                 | `IOS_ENABLED_FEATURE` | off; set `true` to turn on  |

There is no store deployment yet. The iOS screenshots artifact is the only delivery step. macOS runners are free for
public repositories only.

## Differences from the target stack

`CLAUDE.md` targets Expo, expo-sqlite, Zustand, zod and path aliases. The project is a bare React Native CLI app, so it
uses `@op-engineering/op-sqlite` (MIT) for SQLite, hand-written row validation instead of zod, plain React state instead
of Zustand, and relative imports. Moving to the target stack is a separate decision.

## Privacy

All data stays on the device. There is no account, backend, analytics or third-party SDK.
