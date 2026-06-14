# Health sync (HealthKit and Health Connect): feature breakdown

Source: `CLAUDE.md` and `CONTEXT.md` (sections 3, 4, 6, 7, 8, 9, 14, 15).

## 1. Behavior

- **Platforms:** HealthKit on iOS, Health Connect on Android (the user may need to install or enable it on older
  versions).
- **Read-only at MVP:** steps and sleep; weight optionally. Never write back to the health store.
- **Permissions:** requested per data type, in context, after an explanation. The minimum needed.
- **Denied or unavailable:** the app works fully with manual entry. Never block or nag.
- **Triggers:** app open, manual "Sync now", and at most once per hour while in the foreground. No background sync.
- **First connect:** import the last 30 days. After that, import since `lastSyncAt`.
- **Disconnect:** stops future imports but keeps existing data unless the user deletes it.
- **UI:** imported entries are labeled by source; Settings shows connection state and last sync time.
- **Source of truth:** samples are imported into SQLite. The UI never reads the health store directly.

## 2. Data

- **Entry fields used:** `source: 'healthkit' | 'health_connect'`, `externalId`, plus the usual entry fields.
- **Dedupe:** unique on (`source`, `externalId`); imports are idempotent.
- **Settings:** `lastSyncAt`.
- **Precedence:** for steps, an imported total wins unless the user edited that day (see `steps-log`).

## 3. Layers

| Layer      | Location                                 | Job                                                      |
|------------|------------------------------------------|----------------------------------------------------------|
| Interface  | `features/health-sync/`                  | `HealthProvider`: `isAvailable`, `requestPermissions`, `readSteps`, `readSleep` |
| Adapters   | `features/health-sync/`                  | HealthKit, Health Connect, and a no-op/mock provider     |
| Schema     | `features/health-sync/schema.ts`         | zod validation of every sample at the boundary           |
| Service    | `features/health-sync/services/`         | Pure rules: date ranges, throttle, map samples to entries|
| Repository | `db/`                                    | Idempotent upsert on (`source`, `externalId`)            |
| Hooks      | `features/health-sync/hooks/`            | `useHealthSync`, `useHealthPermission`                   |
| Config     | `app.config.ts`                          | iOS usage strings and Android permissions               |

## 4. Screens and states

- **Settings, Health sync:** connect, per-type toggles, last sync time, "Sync now", disconnect.
- **Permission explanation** before the system dialog; a denied state with calm guidance.
- **States:** unavailable, not connected, syncing, synced, permission revoked, error.

## 5. Edge cases

- Duplicate imports and overlapping ranges
- Permission revoked later in system settings
- Health Connect missing or disabled; unsupported device (use the no-op provider)
- Sleep sessions crossing midnight; timezone differences between source and device
- Samples from several apps or devices for the same day (no double counting)
- First import of 30 days with large data (batch writes, atomic, keep the UI responsive)
- Foreground throttle across app restarts (persist `lastSyncAt`)
- Edited steps must not be overwritten by a later import

## 6. Accessibility and privacy

- All strings through i18n. Clear explanation of what is read and why; no medical claims.
- Never log sample values or tokens. Data stays on the device.
- Declare usage descriptions and permissions in `app.config.ts`, not by hand-editing native folders.
- Health apps declaration on Google Play and the Health Connect permission rationale are needed before release.

## 7. Tests

- **Unit:** sample validation, date range and throttle rules, mapping and dedupe, precedence.
- **Component:** denied and unavailable states, connect and disconnect, "Sync now" (provider mocked).
- **Platform:** verified on both iOS and Android devices; never ship checked on only one.
- **E2E (Maestro):** permission denied still allows manual entry.

## 8. Build order and status

| # | Step                                          | Status      |
|---|-----------------------------------------------|-------------|
| 1 | `HealthProvider` interface and mock provider  | Done (no-op stand-in; tests use in-memory fakes) |
| 2 | Sample schema and mapping service             | Done (hand-written checks, no zod) |
| 3 | Idempotent import in the repository           | Done |
| 4 | Sync orchestration (throttle, ranges)         | Done |
| 5 | HealthKit adapter                             | Done, not run on a device |
| 6 | Health Connect adapter                        | Done, not run on a device |
| 7 | Settings UI and permission flow               | Done |

## 9. Open questions

- Should steps and sleep sync at MVP, or manual only first? (CONTEXT.md open question 2.)
- Which native libraries for HealthKit and Health Connect? Each is a new dependency and needs a development build;
  evaluate maintenance and compatibility first.
- Minimum OS versions: iOS and Android API level are unconfirmed.
- Is weight import in scope?

## 10. Implemented so far

- **Libraries:** `@kingstinct/react-native-healthkit` (iOS) and `react-native-health-connect` (Android), with
  `react-native-nitro-modules`. Both are read-only and are loaded the first time they are used, so the rest of the app
  never imports them. The app talks to a small `HealthProvider` interface; a no-op provider covers devices with neither.
- **What is read:** steps and sleep only. The Android manifest asks for the two matching read permissions, the iOS
  Info.plist has a read usage description (no write description, since nothing is written), and the HealthKit
  entitlement is set up. Android's minimum SDK is raised from 24 to 26, which Health Connect requires.
- **Steps:** daily totals computed by the store itself, so the same steps from two apps are not counted twice.
- **Sleep:** asleep stretches from all sources are merged, a gap of three hours or more starts a new night, and a night
  belongs to the day you woke up. Only nights the sleep log accepts (15 to 1,440 minutes) are kept.
- **Import:** unique on source and external id, so running it twice changes nothing. A day with a manual steps total, or
  a manually logged sleep session, is skipped, so edits are never overwritten. The last sync time is saved only after a
  full success, so a failed run retries the same days.
- **When it runs:** after connecting (last 30 days), when the app opens and when it returns to the foreground (at most
  once an hour, from the last sync day), and with "Sync now". No background sync.
- **Settings, Health data:** an explanation of what is read and why before the permission dialog, connect, disconnect,
  last sync time, a calm note if permission is denied, and a plain message if the store is unavailable.
- **Onboarding:** the optional third screen can connect it, only when tapped.
- Disconnecting stops imports and keeps what was imported. Delete all data clears the connection and the last sync time.

## 11. Remaining work

- **Never run on a device:** HealthKit and Health Connect need a real build. The iOS project edits (entitlements file,
  Info.plist) and the Android manifest were made by hand and could not be compiled here. The HealthKit capability must
  also be enabled for the app id in the Apple developer account, and testing needs a device with Health data.
- **Release paperwork:** Google Play's Health apps declaration and Health Connect permission rationale, and Apple's
  App Review notes for HealthKit.
- **Data refresh:** Home and History pick up imported data the next time they are shown; a sync that finishes while Home
  is open does not repaint it yet.
- **Weight:** optional import is not built (the breakdown marks it optional).
- **Edge cases not covered:** switching from one store to the other on the same account, a sleep night longer than 24
  hours, and daylight saving shifts inside a night.
- **Stale rows:** if the user deletes the manual steps total for a day, the next sync imports that day again.
- **Tests:** none written on request. Needed: sleep merging and splitting, invalid sample filtering, sync ranges and the
  hourly throttle, idempotent import, skipping edited days, permission denied, and unavailable store.
