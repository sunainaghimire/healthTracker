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
| Day detail               | Done: tap a day in History to change or delete its entries                             |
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

## Run the app

The app talks to **Metro**, the JavaScript dev server, on **port 8081** (React Native's default; this project does not
change it). Start Metro first and leave it running, then build and launch the app from a second terminal.

```sh
# Terminal 1: Metro on port 8081
npm start

# Terminal 2: pick one
npm run android     # Android emulator or a USB-connected device
npm run ios         # iOS simulator (macOS only)
```

**Android**

- Start an emulator from Android Studio (Device Manager) or plug in a device with USB debugging on, then run
  `npm run android`. The first build is slow (several minutes).
- `npm run android` forwards the port for you (`adb reverse tcp:8081 tcp:8081`). If the app shows a red "Could not
  connect to development server" screen, run that command yourself, or open the dev menu (`Ctrl + M` in the emulator),
  choose **Settings → Debug server host & port** and enter `10.0.2.2:8081` for an emulator, or your computer's IP and
  `:8081` for a Wi-Fi device.
- Target a specific device with `npm run android -- --device "<name>"`; `adb devices` lists what is connected.

**iOS** (needs a Mac with Xcode; see the iOS setup above)

- Run `npm run ios`. The simulator reaches Metro at `localhost:8081`.
- Pick a simulator with `npm run ios -- --simulator "iPhone 16"`, or list them with `npm run ios -- --list-devices`.
- On a physical iPhone, run it from Xcode (open `ios/healthTracker.xcworkspace`), keep the phone on the same Wi-Fi as
  the computer, and set the bundler address in the dev menu to `<computer IP>:8081`.

**If port 8081 is already in use**, use another one in all three places:

```sh
npm start -- --port 8082
npm run android -- --port 8082
npm run ios -- --port 8082
```

Reload with `R` `R` (Android) or `R` in the iOS simulator; open the dev menu with `Ctrl + M` (Android) or `Cmd + D`
(iOS simulator). If the app behaves oddly after changing dependencies, restart Metro with `npm start -- --reset-cache`.

## Commands

```sh
npm start          # Metro dev server (port 8081)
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
├── screens/                 # compose features into screens (Home, History, DayDetail, DatabaseGate)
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
| `ios-screenshots.yml`             | Builds the iOS simulator app on macOS; uploads screenshots and a walkthrough video | `IOS_ENABLED_MAIN`    | on; set `false` to turn off |
|                                   |                                                                 | `IOS_ENABLED_FEATURE` | on; set `false` to turn off |

There is no store deployment yet. The iOS artifacts are the only delivery step. macOS runners are free for public
repositories only.

### Seeing the iOS version without a Mac

Open the finished "iOS screenshots" run on GitHub (Actions tab) and download these artifacts from the bottom of the page:

- `ios-screenshots`: the Home screen in light and dark mode.
- `ios-walkthrough`: `walkthrough.mov`, a screen recording of the app being used (quick-add, undo, a custom amount,
  the History tab, a day's entries, the 30 day view). Open it with QuickTime, VLC or a browser.
- `maestro-logs`: Maestro's own logs and failure screenshots, for when the walkthrough breaks.

The walkthrough is driven by [Maestro](https://maestro.mobile.dev) (open source) using `e2e/water-log-walkthrough.yaml`,
which finds buttons by their accessibility labels. If the walkthrough step fails, the job still passes so the screenshots
are kept; look for the red step in the run. To run the flow yourself on a Mac with a simulator booted and the app
installed: `maestro test e2e/water-log-walkthrough.yaml`. It is a recording, not a live app you can control.

## Differences from the target stack

`CLAUDE.md` targets Expo, expo-sqlite, Zustand, zod and path aliases. The project is a bare React Native CLI app, so it
uses `@op-engineering/op-sqlite` (MIT) for SQLite, hand-written row validation instead of zod, plain React state instead
of Zustand, and relative imports. Moving to the target stack is a separate decision.

## Privacy

All data stays on the device. There is no account, backend, analytics or third-party SDK.
