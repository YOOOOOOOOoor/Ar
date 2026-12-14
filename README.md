# Ar

Ar is an Android-first room visualization and interior design app. The current implementation scope is **Method 1: Manual Room Builder**. Photo reconstruction and live AR remain future methods; see [ROADMAP.md](ROADMAP.md) and [ARCHITECTURE.md](ARCHITECTURE.md).

## Current state

[App.tsx](App.tsx) contains the Phase 0 rendering proof: an open-front room rendered with React Three Fiber's native entry point, one-finger orbit, two-finger pinch zoom, and an approximate JavaScript frame callback rate. This is not yet a room editor. The 3D rendering has not yet been tested on the Samsung Galaxy M13. See [PROGRESS.md](PROGRESS.md).

## Stack

- React Native, Expo SDK 58 development build, and TypeScript
- React Three Fiber native Canvas, Three.js, and Expo GL
- GLB/glTF planned for furniture assets
- SQLite planned for local projects; persistence is not implemented
- EAS Build for cloud Android development builds; no local Android toolchain is required

## Windows prerequisites

- Node.js 22.13 or newer (Node.js 26.15.0 is installed in the inspected environment).
- An Expo account and internet access for EAS and npm.
- Samsung Galaxy M13 with Wi-Fi and permission to install the internally distributed APK.

Android Studio, Android SDK, Java/JDK, and an emulator are **not required on this PC** for an EAS cloud build or direct APK installation. Expo SDK 58 / React Native 0.88.2 target Android API 36, compile with SDK 37, and support Android 7 and newer.

## Install dependencies and run checks

From the project root in PowerShell:

```powershell
npm.cmd install
npx.cmd expo install --check
npm.cmd run typecheck
npx.cmd expo-doctor
```

`npm.cmd` and `npx.cmd` avoid PowerShell's script-execution-policy block on `npm.ps1`/`npx.ps1`. Commit the generated `package-lock.json` so local and EAS installs use the same dependency tree. The Expo install check should report no SDK-mismatched packages before building.

## Link the project to Expo EAS

The Android application ID is `com.ar.roomstudio`. It is already configured as `expo.android.package` in [app.json](app.json). The project is not yet linked to an Expo account/EAS project because that step creates or updates remote account state.

When you are ready to link it, run:

```powershell
npx.cmd eas-cli@latest login
npx.cmd eas-cli@latest init
```

Complete the prompts using the Expo account that should own Ar. `eas init` links the project and writes its EAS project ID into `app.json`. Keep that ID in the project configuration.

## Build the development APK in the cloud

[eas.json](eas.json) defines a `development` profile with `developmentClient: true`, internal distribution, and Android `buildType: apk`.

When explicitly ready to start the cloud build, run:

```powershell
npx.cmd eas-cli@latest build --platform android --profile development
```

This command was **not run** while preparing the project. Wait for the EAS build to complete and use the build page/download link to install the APK on the phone. Open the link on the M13, download the APK, allow the browser to install apps when Android prompts, then install and open Ar.

## Connect the installed app to local Metro

1. Put the Windows PC and M13 on the same Wi-Fi network. Guest Wi-Fi/client isolation can prevent devices from reaching each other.
2. If Windows Firewall prompts for Node.js, allow it on the private network. The phone must be able to reach the PC on Metro's local network port.
3. From this project directory, start Metro:

   ```powershell
   npm.cmd start
   ```

   This runs the package script `expo start --dev-client` and displays a QR code.

4. Open the installed Ar development client on the M13 and scan the QR code with its development launcher (or open the QR link with the phone camera). Select the Ar development server entry if prompted.
5. Keep Metro running while using the app. JavaScript/TypeScript changes will load from the PC over Wi-Fi. Rebuild the APK through EAS after changing native dependencies or native app configuration.

If LAN discovery is blocked by the network, try `npx.cmd expo start --dev-client --tunnel`; tunnel mode may require downloading an additional tunneling package and is slower.

## Phase 0 phone checks

Record the device Android version, build link/build ID, date, and observations in [PROGRESS.md](PROGRESS.md):

1. Confirm cold start and that the room renders without a blank canvas or crash.
2. Test repeated orbit and pinch gestures; background and reopen the app.
3. Observe the displayed callback-rate signal at idle and during orbit. It counts JS `useFrame` callbacks, not GPU/display presentation.
4. Record stutter, heat, crashes, and relevant Android logs if available. Use a separate device profiling path for memory measurements; this PC intentionally has no Android Studio/SDK.

Do not mark Phase 0 complete until the actual M13 build, native rendering, and touch interactions have been observed and recorded. EAS configuration and dependency metadata alone do not prove rendering compatibility.

## Project documents

- [ROADMAP.md](ROADMAP.md) — product vision and phased plan.
- [ARCHITECTURE.md](ARCHITECTURE.md) — shared room data and module boundaries.
- [PROGRESS.md](PROGRESS.md) — current implementation and validation status.
