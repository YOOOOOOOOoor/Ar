# Ar Progress

## Current milestone

**Phase 0 — technical validation: in progress, not passed.** The testing workflow is prepared for an EAS cloud development APK and a physical Samsung Galaxy M13. No EAS cloud build has been started.

## Existing rendering proof

- `App.tsx` renders the existing open-front room using React Three Fiber's native Canvas.
- One-finger drag adjusts the camera orbit; two-finger pinch adjusts camera distance.
- The on-screen FPS value is an approximate JavaScript `useFrame` callback rate, not a GPU/display frame measurement.
- The rendering proof has not been rewritten as part of the EAS setup.

## EAS preparation

- `eas.json` has a `development` profile with `developmentClient: true`, `distribution: internal`, and `android.buildType: apk`.
- `expo-dev-client` is declared at the SDK 58-compatible range `~58.0.23`.
- React Native is aligned to Expo SDK 58's bundled `0.88.2`; React remains `19.3.0`.
- The Android application ID is configured as `com.ar.roomstudio`.
- `app.json` is not yet linked to an EAS account/project (`extra.eas.projectId` is not configured). `eas init` is the user's first account-dependent setup step.
- No cloud build has been run, and no APK exists yet.

## Checks run in this environment

- Inspected `package.json`, `app.json`, `App.tsx`, README and project documentation before editing.
- Verified Expo SDK 58's bundled dependency versions and R3F 9.4 peer ranges from published metadata.
- Parsed `package.json`, `app.json`, `eas.json`, and `tsconfig.json` as JSON successfully.
- `npm.cmd install --verbose --fetch-retries=0 --fetch-timeout=20000` failed because the npm registry request was denied with `EACCES` in this environment. The first install attempt was stopped after remaining silent for about a minute.
- `npx.cmd expo install --check` and `npx.cmd expo-doctor` were attempted but could not complete without installed dependencies/registry access; both remained silent and were stopped.
- `npm.cmd run typecheck` was run and failed because `tsc` is unavailable until dependencies can be installed. No TypeScript result is claimed.
- The project currently has no `node_modules` or `package-lock.json`.
- No local Android tools were installed or used, consistent with the chosen cloud-build workflow.

## Remaining Phase 0 work

1. On a network-enabled Windows machine, install dependencies, run Expo SDK compatibility checks and TypeScript, and commit the generated lockfile.
2. Log in to Expo and run `eas init` to link the project and add its EAS project ID to app config.
3. Start the EAS development APK build when authorized; download/install it on the Galaxy M13.
4. Connect the M13 to the local Metro server over Wi-Fi and verify the room renders and gestures work.
5. Record phone/Android version, EAS build ID, rendering, gesture response, callback-rate observations, and failure logs here.

Phase 1 has not started. No onboarding, dashboard, project-management flow, navigation, or design-system work has been added.
