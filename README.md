# kowep

A tiny TypeScript checker: ics merge for calendar files, readable in one sitting.

Ics merge checks for calendar files (typescript, single file, no dependencies)

## Documentation

- [Usage](./USAGE.md)
- [Design](./DESIGN.md)
- [Releases](https://github.com/tahuq/kowep/releases)
- [Wiki](https://github.com/tahuq/kowep/wiki)

## Setup

```sh
npm install github:tahuq/kowep
```

Zero dependencies; requires Node 20 or newer.

## Quick start

```sh
npx kowep sample.ical
```

From code:

```ts
import { run } from "./index";

process.exitCode = run(["--apply", "sample.ical"]);
```

Returns 0 if nothing was found, 1 if any check failed, 2 if the input could not be read.

## Command-line options

| Option | Effect |
|---|---|
| `--stop` | halt after the first failing check |
| `--apply` | write fixes to a new file |
| `--json` | emit a JSON array of findings |
| `--first N` | check only the first N events |

## The problem

What goes wrong in practice: exceptions to a recurrence are stored as separate RECURRENCE-ID events; and separately, all-day events use DATE values, not midnight date-times.

## Checks

- Recurrence rules with time zones expand differently across DST changes.
- UID collisions make clients merge unrelated events.
- VTIMEZONE blocks can disagree with the current IANA rules.
- Lines longer than 75 octets must be folded.

## Common questions

**Large inputs?**
It reads events incrementally, so memory use stays low.

**CI friendly?**
Yes; exit status plus optional JSON.


## Reporting issues

Pull requests should add a test that fails before the fix.

## Reference

Exceptions to a recurrence are stored as separate RECURRENCE-ID events. All-day events use DATE values, not midnight date-times. Recurrence rules with time zones expand differently across DST changes. UID collisions make clients merge unrelated events. VTIMEZONE blocks can disagree with the current IANA rules. Lines longer than 75 octets must be folded.

## Example run

```
[FIXABLE] kowep event=1 exceptions to a recurrence are stored as separate RECURRENCE
[OK] kowep event=2 all-day events use DATE values, not midnight date-times
[OK] kowep event=3 recurrence rules with time zones expand differently across D
[OK] kowep event=4 UID collisions make clients merge unrelated events
[WARN] kowep event=5 VTIMEZONE blocks can disagree with the current IANA rules
[WARN] kowep event=6 lines longer than 75 octets must be folded
[WARN] kowep event=7 exceptions to a recurrence are stored as separate RECURRENCE
[OK] kowep event=8 all-day events use DATE values, not midnight date-times
```

## How it is tested

Tests run every check against small inputs and compare the result with a golden file. Regressions get a new golden file.

## Principles

Unclear input is flagged rather than interpreted. Results on stdout, errors on stderr. Everything is a command-line option.

## Releases

- No release yet.
