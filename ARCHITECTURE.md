# Architecture milestone 0.0.3.41

Browser-native ES modules; no bundler. Entry: index.html → core/game.js. MainMenu.js is a separate classic script.

## Direct dependencies

- `gameplay/events.js`
- `storage/records.js`
- `storage/settings-store.js`
- `player/controls.js`
- `ui/hud.js`
- `graphics/performance.js`
- `graphics/textures.js`
- `ship/exterior.js`
- `graphics/materials.js`
- `ship/lower-deck.js`
- `ship/cabin.js`
- `ship/deck.js`
- `ship/hull.js`
- `graphics/ocean-shader.js`
- `graphics/quality.js`
- `multiplayer/protocol.js`
- `multiplayer/synchronization.js`
- `items/cargo.js`
- `player/inventory.js`
- `player/camera.js`
- `player/animations.js`
- `player/movement.js`
- `systems/navigation.js`
- `ui/radar.js`
- `systems/pump.js`
- `systems/crisis.js`
- `systems/flooding.js`
- `systems/engine.js`
- `systems/electrical.js`
- `ship/buoyancy.js`
- `world/waves.js`
- `world/weather.js`
- `audio/audio-engine.js`
- `gameplay/rules.js`

## Boundaries

The core still owns mutable round state, the frame loop, scene equipment, interactions, and connection lifecycle. Host is authoritative for simulation. Storage persists records and graphics preferences, not complete worlds.

## Release verification

Syntax checks and targeted logic comparisons are not browser integration tests. Before further gameplay changes, test startup, training, solo rescue, touch controls, all quality profiles, cargo, swimming, and two-device CO-OP including reconnect. The full dependency audit exceeded the tool call limit; complete it in smaller batches.

Backup: `backup/pre-modularization-0.0.3.21`.
