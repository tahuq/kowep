# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

Ics merge checks for calendar files (typescript, single file, no dependencies).

## Layout

- `index.ts`: single entry point (`run`).
- `README.md`, `USAGE.md`, `DESIGN.md`: docs.

## Conventions

- No runtime dependencies.
- Keep output deterministic and exit codes stable.
