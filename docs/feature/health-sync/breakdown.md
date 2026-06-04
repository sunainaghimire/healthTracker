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
| 1 | `HealthProvider` interface and mock provider  | Not started |
| 2 | Sample schema and mapping service             | Not started |
| 3 | Idempotent import in the repository           | Not started |
| 4 | Sync orchestration (throttle, ranges)         | Not started |
| 5 | HealthKit adapter                             | Not started |
| 6 | Health Connect adapter                        | Not started |
| 7 | Settings UI and permission flow               | Not started |

## 9. Open questions

- Should steps and sleep sync at MVP, or manual only first? (CONTEXT.md open question 2.)
- Which native libraries for HealthKit and Health Connect? Each is a new dependency and needs a development build;
  evaluate maintenance and compatibility first.
- Minimum OS versions: iOS and Android API level are unconfirmed.
- Is weight import in scope?
