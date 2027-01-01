# Campus Bio-Pixels — Agent rules

## Roles: Inkling (main session) and DeepSeek (@deepseek-general)

Two agents, two separate jobs. Don't mix them up.

### Main session — Inkling 2 Small (bulk / general work)

Keep high-volume, low-judgment work in the main session:

- Reading and scanning large files, broad repo sweeps, summarizing the codebase
- Boilerplate generation, module scaffolding, multi-file refactors
- Exploratory implementation and iteration where speed and volume matter more than precision

### @deepseek-general — DeepSeek V4.1 Flash (free) (precision / vision subagent)

Delegate only scoped, minimal-context subtasks to `@deepseek-general`:

- Inspecting an image/screenshot for a specific defect
- Complex math or physics debugging (3D scene math, collisions, transforms)
- Surgical root-cause analysis of a failing test or bug
- High-precision, targeted code edits or review of a small diff

When delegating, hand over only the files/snippets and the precise question — never the whole repo or long histories. Ask for a minimal unified diff and a crisp summary back, not full-file rewrites.

### Notes

- `@inkling` (the token-heavy bulk subagent from the global config) is not used in this project — bulk work stays in the main session. Use it only in DeepSeek-primary workflows elsewhere.
- Do not send images/screenshots or full-repo context to the main session when a precision subtask is what's actually needed — delegate to `@deepseek-general` instead.
