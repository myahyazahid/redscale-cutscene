---
name: redscale-cutscene
description: Direct, audit, repair or export in-game 3D cutscenes, including Three.js playback, GLB pose and prop contact, camera continuity, acting and skip or replay faults. Gunakan untuk penyutradaraan, audit atau perbaikan adegan game. Exclude unrelated static art, icon edits and asset price queries.
---

# Redscale Cutscene 1.0.0

For a new scene, first locate the game loop, asset registry, camera owner and transition hooks. Reuse the host renderer and keep the result playable. If the user requests a standalone cutscene, deliver a runnable entry point with explicit playback controls. The optional Three.js runtime is distributed separately.

Use the request language and the host’s local rules. Identify the requested mode, scene purpose, permitted shot and protected beats. Inspect the actual units, axis conventions, rig, actor ownership, animation layers, cue clock, device target and gameplay return contract before choosing an edit. Do not assume a previous game's names or paths.

- Research or audit only. Keep inputs unchanged. Report the smallest reproducible window and distinguish measurement from interpretation. If an asset is unavailable, isolate what can still be tested and state what remains unknown.
- Direct or produce. Use [acting and camera](references/directing.md) for intent, staging, original shots, reactions and sound. Match language, accessible captions and reduced motion to the host.
- Diagnose or correct. Use [motion and contact](references/motion.md) for full-frame inspection, anchors, stance, rig mapping, and reversible shot-local edits. When executable helpers are available, run scripts/inspect.py on compatible traces, resolving paths from this skill folder. Unsupported inputs need an explicit adapter.
- Integrate or export. Use [playback](references/playback.md) for Three.js ownership, fallback, frame clocks and hybrid state.

Preserve an immutable parent. Review a proposed patch on a copy, then re-inspect the full target and untouched controls. Reject a candidate if it introduces a new defect or loses a protected action. Stop on repeated failure or the agreed budget. Keep the best verified revision. Missing critics do not block geometric tests and cannot establish artistic approval.

Report exact frame IDs and clock, cause if supported, before/after evidence, skipped checks, and release or rollback scope. Do not overwrite assets on an audit or claim visual quality from numeric checks alone.
