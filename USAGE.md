# kowep usage

A tiny TypeScript checker: ics merge for calendar files, readable in one sitting.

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
