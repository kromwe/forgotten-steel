# Modern foundation (v0.2.0)

Preserve main as the legacy playable baseline until the replacement passes acceptance tests. Reuse story, original music and approved art, not legacy architecture by default.

## Architecture
- TypeScript domain engine: deterministic commands, immutable state transitions, validated content IDs, injected random source for combat.
- Browser presentation: responsive semantic HTML controls and layered accelerated canvas rendering; touch, keyboard and controller adapters share commands. Classic parser is an optional adapter, never a separate engine.
- Versioned save envelopes with validation, migration and last-known-good recovery; never execute saved content or inject saved HTML. Explicit save failures; no silent deletion.
- Content and assets separate from engine. Relative asset URLs for Pages. No remote runtime scripts, telemetry or mandatory network services.
- Prefer browser APIs and a minimal pinned toolchain. Evaluate TypeScript compiler and bundler before adoption; desktop packaging is deferred and independently audited.
- CI: clean install, type checking, unit and browser integration tests, production build, dependency audit and deployment only from reviewed main. Review advisories by actual exposure; no forced upgrades.

## First playable milestone
Crossroads, forest path and village prototype with contextual choices, visible version, responsive landscape layout, inventory and memory progression, save/load and Classic adapter. Original art is provisional. Character animation and tactical combat follow once state/input contracts are stable.

## Acceptance gates
Deterministic state tests; malformed and future-version saves rejected safely; no lost save on write failure; no duplicate rewards; no required typing; keyboard/touch navigation; browser smoke tests; physical iPad test; no unresolved exploitable high/critical findings before release. Steam Deck compatibility requires physical testing. No claim of commercial readiness from CI alone.
