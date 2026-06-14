# Onboarding: feature breakdown

Source: `CLAUDE.md` and `CONTEXT.md` (sections 1, 3, 6, 7, 9, 10, 11, 12).

## 1. Behavior

- **First launch only,** at most 3 screens:
  1. **Purpose:** what the app does, in plain words.
  2. **Privacy promise:** data stays on the device, no account. Includes the wellness disclaimer: "HealthTracker is for
     general wellness and does not provide medical advice. Talk to a healthcare professional about your health."
  3. **Optional permissions:** notifications and health data, each explained first, each skippable.
- **Never block:** skipping every permission still lands on Home. Permission requests happen only after the user taps to
  enable, never automatically.
- **After completion:** land on Home with empty-state hints. `onboardingCompleted` is saved.
- **Tone:** warm and simple. No pressure.

## 2. Data

- **Settings (key-value):** `onboardingCompleted`. Permission outcomes are held by the relevant features
  (`reminders`, `health-sync`), not duplicated here.

## 3. Layers

| Layer      | Location                         | Job                                                         |
|------------|----------------------------------|-------------------------------------------------------------|
| Service    | `features/onboarding/services/`  | Pure rules: which steps to show                             |
| Hooks      | `features/onboarding/hooks/`     | `useOnboarding` (step, complete, skip)                      |
| Components | `features/onboarding/components/`| Step screens, pager and dots                                |
| Other features | their public `index.ts`      | Permission requests via `reminders` and `health-sync`       |
| Routes     | `app/`                           | Gate in `_layout.tsx` redirects based on `onboardingCompleted` |

## 4. Screens and states

- Three step screens with Next, Back and Skip actions.
- Loading state while the completion flag is read, so Home does not flash first.
- Error state if the flag cannot be read (default to showing onboarding).

## 5. Edge cases

- App killed mid-onboarding (resume at the start, flag only set on finish)
- Permission denied or "ask later" on either platform
- Health store unavailable (older Android without Health Connect): hide or explain, never block
- Back gesture on both platforms
- Large text and small screens (content must scroll, not clip)
- Existing user after reinstall or restore (flag may be absent)
- Delete all data resets the flag

## 6. Accessibility and privacy

- Screen reader order and labels, 44×44 pt targets, font scaling, reduce motion honored, light and dark mode.
- All strings through i18n.
- Collect nothing during onboarding. No analytics.

## 7. Tests

- **Unit:** step selection.
- **Component:** skip path, complete path sets the flag, permissions only requested on tap, disclaimer shown.
- **E2E (Maestro):** first launch to Home with permissions skipped; permission denied still works.

## 8. Build order and status

| # | Step                                 | Status      |
|---|--------------------------------------|-------------|
| 1 | Flag persistence and route gate      | Done (saved in the `settings` table; gate wraps the tabs) |
| 2 | Step screens (purpose, privacy)      | Done |
| 3 | Permissions step                     | Done (notifications and health data, each only when tapped) |
| 4 | Empty-state hints on Home            | Already present on the water and steps cards |

## 9. Open questions

- Does onboarding include a unit choice, or only the locale default with a Settings override?
- Illustrations or copy approved by the client? (Branding is unconfirmed.)
- Minimum age: CONTEXT.md sets 13. Is an age gate needed, or only a mention in the terms?

## 10. Implemented so far

- Two skippable screens: purpose, and the privacy promise with the wellness disclaimer. Next, Back and Skip work, the
  Android back button steps back, and the content scrolls at large text sizes.
- `OnboardingGate` wraps the tabs. It shows a loading state while the flag is read, shows the walkthrough if the flag
  is missing or unreadable, and saves `onboardingCompleted` only when the user finishes or skips. An interrupted
  walkthrough starts over.
- Delete all data clears the flag, so the walkthrough shows again right away.
- Nothing is collected and no permission is requested.

## 11. Remaining work

- **Permissions step (step 3):** notifications and health data, each explained first and each skippable. Waits on
  `reminders` and `health-sync`. Add `'permissions'` to `ONBOARDING_STEPS` when they exist (three screens is the cap).
- **Reduce motion:** nothing animates yet; recheck if transitions are added.
- **Open questions:** unit choice during onboarding (today the device locale decides, with a Settings override),
  approved copy and illustrations, and whether an age gate is needed.
- **Existing users:** anyone with data but no saved flag sees the walkthrough once.
- **Tests:** none written on request. Needed: skip and finish paths set the flag, the disclaimer is shown, delete-all
  brings the walkthrough back, and the Maestro first-launch flow.

## 12. Permissions step (added)

The third and last screen is built: notifications and health data, each explained first and each asked for only when its
button is tapped, with a calm note if refused. Skipping both lands on Home. Onboarding is now the three screens the
product allows. Still open: unit choice during onboarding, approved copy and illustrations, and an age gate.
