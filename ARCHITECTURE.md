# Ar Architecture

## Architectural goal

Room creation is an input boundary. Every creation method produces a candidate room that is validated and converted to the same versioned `RoomDocument`. The shared editor, geometry engine, renderer, furniture systems, and persistence layer consume that representation rather than depending on how the room was created.

Only the manual creation module is in current scope. Photo reconstruction and live AR are architectural extension points only; they are not being implemented now.

## System boundaries

```text
Manual Builder (current) ─┐
Photo Reconstruction (future) ─┼─> Room Import/Validation ─> RoomDocument
Live AR Scanner (future) ─────┘                              │
                                                             ├─> 2D Room Editor
                                                             ├─> Geometry Engine ─> R3F Native Renderer
                                                             ├─> Furniture Catalog/Placement/Fit
                                                             ├─> Appearance and viewing controls
                                                             └─> Project Repository ─> SQLite
```

The diagram describes intended boundaries, not existing modules. The current implementation is a single Phase 0 screen and does not yet have these domain systems.

## Shared room data model

Use a source-neutral, versioned domain document. A proposed initial TypeScript shape is:

```ts
type RoomDocument = {
  id: string;
  schemaVersion: number;
  name: string;
  dimensionsUnit: 'm'; // canonical storage and geometry unit
  source: { method: 'manual' | 'photo' | 'ar'; createdAt: string };
  floor: {
    boundary: Array<{ id: string; x: number; z: number }>;
    finishId?: string;
  };
  walls: Array<{
    id: string;
    startVertexId: string;
    endVertexId: string;
    height: number;
    thickness: number;
    finishId?: string;
    openings: Array<{
      id: string;
      kind: 'door' | 'window';
      offset: number; // distance along the wall from its start, in meters
      width: number;
      height: number;
      sillHeight: number;
    }>;
  }>;
  furniture: Array<{
    id: string;
    assetId: string;
    position: { x: number; y: number; z: number };
    rotationY: number;
    dimensions: { width: number; height: number; depth: number };
    finishId?: string;
  }>;
};
```

This is a design contract to refine during room configuration and builder work, not implemented code. Decide whether door/window sill height is required by kind before the Phase 2/3 model is finalized. The model should also add per-measurement provenance/confidence only when a future reconstruction method needs it; do not burden manual editing with speculative fields.

Rules:

- Store geometry in meters; unit preferences affect input/display, never geometry semantics.
- Use stable IDs for walls, openings, vertices, and furniture instances.
- Define openings relative to a wall so moving a wall preserves their association.
- Validate references, dimensions, polygon closure/winding, and opening fit before geometry generation.
- Keep appearance as catalog/material references rather than embedding renderer-specific material objects.
- Increment `schemaVersion` for persisted data changes and migrate old documents explicitly.
- Treat imported geometry as untrusted input: retain source metadata and run the same validation as manual geometry.

## Creation method modules

Each creation module owns its own interaction and source-specific processing, then outputs a `RoomCandidate` or `RoomDocument` through a shared import/validation boundary.

- **Manual Builder (current):** measurements and user-edited walls/openings become the candidate.
- **Photo Reconstruction (future):** photographs/service results and scale correction become the candidate; confidence/provenance can explain uncertain measurements.
- **Live AR Scanner (future):** tracking/surface observations and user corrections become the candidate; capability detection gates entry.

None of these modules should own canonical project persistence, the furniture catalog, the shared editor, or renderer logic. No adapter for the future methods should be written until its feature phase is authorized.

## Geometry and rendering

Keep pure room validation and geometry construction in a platform-neutral domain layer. Convert the validated room and furniture instances into a render scene through a rendering adapter. The current proof uses React Three Fiber's native Canvas and Expo GL. UI state should control camera and selection without becoming the canonical room state.

The renderer should:

- Render only validated domain geometry.
- Keep Three.js objects/materials out of saved room documents.
- Load models/materials on demand and dispose GPU resources when projects/assets leave view.
- Have quality choices tied to measured device capability and profiling.
- Keep camera controls independent from source method.

Phase 0 must establish whether the current native renderer is acceptable on the M13. If it fails, compare a compatible renderer before building editor behavior; retain the room-document contract regardless of renderer choice.

## Room editor

The shared editor receives a `RoomDocument` plus editor state (selection, active tool, camera, temporary drag/validation state). Keep temporary gestures and selections out of saved geometry until committed. The first implementation order is room configuration, 2D floor plan, openings, then a 3D generated view. Both future room imports should open this same editor after validation.

## Furniture system

Separate:

- Catalog metadata (asset ID, category, dimensions in meters, preview, asset URI, budget/format).
- GLB/glTF asset loading and cache lifecycle.
- Furniture instances stored in the room document.
- Placement rules for wall collision, overlap, openings, and clearances.
- Appearance customization references.

Catalog browsing should not load every model. Dimensions used for fit checks must be explicit domain values and checked against the asset's normalized model bounds.

## Persistence

Use a repository interface between project workflows and SQLite. Save the versioned room document transactionally, keep schema migrations explicit, and support safe project reopen/recovery. Persistence must not depend on renderer objects or on which creation method supplied the room. SQLite is planned, not currently installed or implemented.

## Dependency review and open risks

As declared in `package.json`, Expo SDK `~58.0.0`, React Native `0.88.2`, and React `19.3.0` align with Expo SDK 58's bundled version map. Expo GL `~58.0.4`, Expo Asset `~58.0.21`, Expo FileSystem `~58.0.18`, Expo Status Bar `~58.0.6`, and Expo Dev Client `~58.0.23` match that map. React Three Fiber 9.4.0 declares peers of React `^19`, React Native `>=0.78`, Expo `>=43`, Expo GL `>=11`, and Three `>=0.156`; the selected versions satisfy those declared minimums.

This is dependency metadata compatibility, not runtime validation. Remaining risks:

- R3F native + Expo GL on Android 0.88/New Architecture has not been installed, bundled, or built in this workspace. Peer ranges do not prove native rendering works.
- `package.json` has version ranges and there is no lockfile yet, so the exact resolved tree is not reproducible. Generate and commit a lockfile after dependency installation and SDK compatibility checks.
- This workspace blocks npm registry access (`EACCES`), so dependencies could not be installed and TypeScript could not be checked. The chosen workflow does not require Android SDK/JDK locally; native build and phone runtime validation remain outstanding on EAS and the M13.
- `app.json` has the Android application ID but is not linked to an EAS project until `eas init` adds `extra.eas.projectId`.
- The FPS label counts JavaScript callbacks, not actual GPU/display frame presentation. Use device profiler/logs for the performance gate.
- `three@0.172.0` is above R3F's declared minimum, but GLB loader, Metro asset handling, and actual asset performance have not been exercised.

References reviewed: Expo [SDK version matrix](https://docs.expo.dev/versions/v58.0.0/), Expo [GLView](https://docs.expo.dev/versions/v58.0.0/sdk/gl-view/), [Asset](https://docs.expo.dev/versions/v58.0.0/sdk/asset/), and [FileSystem](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/) references; React Three Fiber [React Native installation guide](https://r3f.docs.pmnd.rs/getting-started/installation) and [v9.4.0 peer metadata](https://github.com/pmndrs/react-three-fiber/blob/v9.4.0/packages/fiber/package.json).
