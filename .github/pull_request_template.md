<!--
How to use this template
- Fill in EVERY section. If one does not apply, write "None" and one line on why. Do not delete sections.
- Replace every <placeholder>. Be specific: a reviewer who has not seen the code should understand the PR from this text alone.
- Write in plain language. Say what is verified and what is not; never claim a platform or test you did not run.
- Do not add tool or AI attribution lines.
-->

## Summary

<!-- Two or three sentences: what feature or fix is this, and what can a user or developer now do that they could not before? -->

<summary>

Type: <feat | fix | refactor | docs | ci | chore>
Related issue or doc: <link, or "None">

## Why

<!-- The problem or goal behind the change. Why now, and why this approach? Mention alternatives you rejected and why. -->

<why>

## What changed

<!-- Group by area. Name the main files or folders and what happened to each. -->

| Area | Change |
|------|--------|
| <area, for example `src/features/entries`> | <what was added, changed or removed> |
| <area> | <change> |

**Behavior before:** <what happened before this PR>
**Behavior after:** <what happens now>

## How it works

<!-- Key design decisions, data flow, rules and edge cases handled. Keep it short; link to docs/ for detail. -->

<how it works>

## Prerequisites

<!-- Everything that must be true or done BEFORE this PR is merged or can run. -->

- [ ] Dependencies: <new packages and why, or "None">
- [ ] Config, environment variables or repository variables: <names and values, or "None">
- [ ] Secrets or accounts needed: <names only, never values, or "None">
- [ ] Data or schema migrations: <migration name, or "None">
- [ ] Tools or versions required (Node, Xcode, Android SDK, and so on): <list, or "None">
- [ ] Other PRs or branches that must merge first: <list, or "None">

## Testing

- [ ] `npm run lint` passes
- [ ] `npm run typecheck` passes
- [ ] `npm test` passes (<number> tests, <coverage note if relevant>)
- [ ] iOS verified: <simulator or device and version, or "Not verified">
- [ ] Android verified: <emulator or device and version, or "Not verified">
- [ ] Light and dark mode checked: <yes, no or not applicable>
- [ ] Accessibility checked (labels, contrast, font scaling, screen reader): <yes, no or not applicable>
- [ ] Edge cases covered: <list, for example empty data, midnight rollover, permission denied>

**Test notes:** <how a reviewer can try it, step by step>

**Screenshots or recordings:** <attach for UI changes, or "None">

## After this is merged to main

<!-- What happens automatically and what changes for users and developers once this lands on main. -->

- **Automatic:** <for example CI runs, which workflows trigger, what artifacts appear>
- **For users:** <what they will see or be able to do, or "No visible change">
- **For developers:** <what to do after pulling main, for example run npm install or pod install>
- **Toggles and defaults:** <repository variables or flags that affect this, and their default>

## Post-merge steps

<!-- Manual actions someone must do after the merge. Number them in order. -->

1. <step, or "None">

## Deployment

<!-- How and where this ships. -->

- **Environment:** <development | preview | production | not deployed>
- **How it ships:** <for example EAS Build and TestFlight / Play internal testing, or "Not deployed; merge only">
- **Rollout:** <all at once, staged, or behind a flag>
- **Rollback plan:** <how to undo it, for example revert this PR, or "Revert the merge commit">
- **Store or policy impact:** <privacy label, permissions or data safety changes, or "None">

## Risks

<!-- What could go wrong, and how likely or serious is it? -->

<risks, or "None known">

## Privacy and safety

- [ ] No health values, tokens or personal data are logged or sent anywhere
- [ ] No medical claims or advice in UI copy
- [ ] The app still works when permissions are denied or the device is offline
- [ ] Docs and changelog updated if behavior changed

## Checklist

- [ ] One concern per PR, no unrelated refactors
- [ ] No `console.log`, commented-out code, unused code or TODOs without a linked issue
- [ ] User-facing strings go through i18n and colors come from the theme
- [ ] Commit messages follow Conventional Commits
