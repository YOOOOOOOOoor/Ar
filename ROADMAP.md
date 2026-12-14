# Ar Product Vision and Roadmap

## Product vision

Ar is an Android-first spatial visualization and interior design application. It helps people recreate real rooms digitally, explore those rooms in 3D, and try furniture, dimensions, colors, and layouts before buying furniture. The long-term product combines room creation, a shared room editor, a furniture library, and fit checking.

Ar should feel premium, modern, elegant, and minimal: clear layouts, considered spacing, refined typography, high-quality presentation, restrained animation, intuitive editing controls, and touch-friendly interactions.

## Room creation methods

Ar will eventually accept room geometry from three independent creation methods. **Only Method 1 is authorized for implementation now.** Methods 2 and 3 are future plans, not current work.

### Method 1 — Manual Room Builder (current)

Users enter measurements and build a room by selecting a shape, creating and editing walls, positioning doors and windows, and configuring wall and floor appearance. They then inspect the generated 3D room, add dimensioned furniture, arrange and customize it, and check whether it fits.

### Method 2 — Photo-to-3D Reconstruction (future)

Users capture or upload multiple room photographs. A future reconstruction service estimates room geometry and scale, provides editable results, and lets users correct dimensions. Its output must enter the same shared room representation and editor used by the manual builder. No photo capture, upload, reconstruction service, or reconstruction UI is in current scope.

### Method 3 — Live AR Room Scanning (future)

On supported devices, a future optional scanner will use the camera and available spatial tracking to estimate the room. It may later place virtual furniture into the real environment. Device capability must be detected; AR must not be assumed to exist on every Android device. No scanning, tracking, or live AR placement is in current scope.

## Product principles

- All creation methods converge on a versioned, source-neutral room representation.
- The shared geometry, rendering, furniture, measurement, collision, customization, and project systems are not owned by any single creation method.
- Store and compute real dimensions in a consistent canonical unit; convert units for display and input.
- Separate interface, domain rules, geometry, rendering, asset loading, and persistence.
- Keep furniture assets lazy-loaded and optimized. Keep the essential workflow usable on ordinary Android phones.
- The Samsung Galaxy M13 is the initial low-end performance benchmark.
- Add future methods only after the Manual Room Builder has a stable shared contract; do not implement future methods prematurely.

## Technology direction

- Platform: Android first
- App: React Native, TypeScript, Expo development builds
- 3D: React Three Fiber native renderer with Three.js and a compatible native GL implementation
- Models: GLB/glTF
- Local project storage: SQLite
- Future backend: Node.js and PostgreSQL
- Future asset storage: cloud object storage

These choices are starting constraints, not proof of working compatibility. Package versions, native build requirements, and device behavior must be checked before relying on them. The current R3F/Expo GL combination remains behind the Phase 0 device gate.

## Development phases

### Phase 0 — Technical validation (current)

- Scaffold the React Native / Expo TypeScript app.
- Render a basic room through the proposed native 3D stack.
- Add camera orbit and zoom.
- Produce an installable Android development APK with Expo EAS and run it on a Samsung Galaxy M13.
- Record rendering behavior, FPS signal, native memory, and compatibility issues.

**Exit gate:** the Android development build renders consistently and responds to touch on the M13; a repeatable performance and memory observation is recorded; blockers and chosen renderer are documented. The current scaffold does not yet meet this gate.

### Phase 1 — Application foundation

- Ar identity, splash/onboarding, home dashboard, and project-management screens.
- Create New Room entry flow and navigation.
- Design tokens and reusable touch-friendly components.
- Define module boundaries without coupling the editor to one room-creation method.

### Phase 2 — Room configuration

- Measurement input and display units.
- Supported room shapes and ceiling height.
- Room configuration validation and clear correction messages.
- Convert accepted inputs into a validated room draft.

### Phase 3 — 2D Manual Room Builder

- Floor-plan canvas and wall creation/editing.
- Wall measurements and geometry validation.
- Door and window placement, dimensions, and wall-relative positions.
- Keep editing interactions separate from room geometry rules.

### Phase 4 — 3D room generation

- Generate a room from the shared model.
- Floor, walls, doors, and windows.
- Basic material and texture assignment.
- Camera controls and useful viewing perspectives.

### Phase 5 — Furniture library

- Categories, browsing, search, and lightweight previews.
- Dimensioned GLB/glTF furniture assets and metadata.
- On-demand loading, asset size budgets, and release/cleanup behavior.

### Phase 6 — Furniture placement and fit

- Add, move, and rotate furniture with real dimensions.
- Wall collision and furniture overlap checks.
- Door and walkway clearance warnings.
- Touch controls for precise placement and recovery from invalid positions.

### Phase 7 — Customization and exploration

- Furniture materials/colors, wall appearance, and flooring.
- Lighting improvements and viewing modes.
- First-person exploration, subject to performance on the M13 benchmark.

### Phase 8 — Persistence and release readiness

- SQLite-backed save/reopen, migrations, autosave, and recovery.
- Profile and optimize frame time, startup, model loading, and memory.
- Android compatibility pass, accessibility/usability review, and release preparation.

### Future Phase 9 — Photo-to-3D

- Capture/import and upload flow, privacy and consent design.
- Server-side room reconstruction and scale calibration.
- Editable geometry and correction workflow.
- Adapter that imports a reconstruction result into the shared room model/editor.

### Future Phase 10 — Live AR

- Device capability detection and optional entry point.
- Spatial tracking and surface detection on supported hardware.
- Room estimate correction and conversion into the shared room model.
- Real-world furniture placement and spatial anchoring where the device supports it.

## First major product milestone

A user can open Ar, create a room, enter accurate measurements, build a 2D plan, add doors and windows, generate the 3D room, add dimensionally accurate furniture, move and rotate it, check fit, and save/reopen the project. This milestone is later than Phase 0; it must not be described as implemented until those workflows are built and tested.
