# HealthTracker

A simple, private daily health tracker for iOS and Android.

> **Log fast. See progress. Keep your data yours.**

HealthTracker is for general wellness and does not provide medical advice. Talk to a healthcare professional about your
health.

Product facts live in [`CONTEXT.md`](CONTEXT.md) and engineering rules in [`CLAUDE.md`](CLAUDE.md).

## Status

Early development. Only the **water log** exists so far; steps, weight, sleep, mood, history, goals and settings are
planned (see `CONTEXT.md`).

| Feature            | State                                                                  |
|--------------------|------------------------------------------------------------------------|
| Water quick-add    | Done: 250 ml and 500 ml buttons, progress, 5 s undo                    |
| Water reminder     | Done as an in-app alert (hourly, off by default, only while app is open) |
| Persistence        | Not yet. Entries are kept in memory and reset when the app restarts    |
| Custom amount, edit/delete, goals, history | Not started                            |

Details and build order: [`docs/feature/water-log/breakdown.md`](docs/feature/water-log/breakdown.md).

## Setup

Complete the React Native [environment setup](https://reactnative.dev/docs/set-up-your-environment) first. Node 22.11
or newer is required.

```sh
npm install
```

For iOS, install CocoaPods dependencies on first clone and after any native dependency change:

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
App.tsx                      # providers and root screen
src/
├── screens/                 # compose features into screens (HomeScreen)
├── features/
│   └── entries/             # water logging
│       ├── components/      # WaterCard, UndoSnackbar
│       ├── hooks/           # useWaterLog, useWaterReminder
│       ├── services/        # pure rules: validation, totals, progress
│       ├── constants.ts
│       ├── types.ts
│       └── index.ts         # public API; other code imports only from here
├── lib/                     # date, id, format helpers
├── theme/                   # light and dark palettes
└── i18n/                    # user-facing strings (English)
```

Key rules:

- Measurements are stored in canonical units (water in ml); conversion happens only at display.
- Each entry records a UTC timestamp, the local calendar date and the timezone, so travel and daylight saving do not
  shift history.
- A day is the device's local calendar day.
- Water amounts outside 1 to 5,000 ml are rejected and not stored.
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

`CLAUDE.md` targets Expo, SQLite, Zustand, zod and path aliases. The project is currently a bare React Native CLI
template without them, so persistence is in memory and imports are relative. Moving to the target stack is a separate
decision.

## Privacy

All data stays on the device. There is no account, backend, analytics or third-party SDK.
