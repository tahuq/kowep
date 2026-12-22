# zicab

zicab is a rotator for applications without built-in log management, renaming, shrinking and expiring their output files.

## Why another rotator

Distribution tooling expects administrator rights and central config, a poor fit for unprivileged services and slim images. Runaway log growth remains a frequent reason machines fall over.

## Usage

```sh
zicab --keep 10 --size 100M ~/svc/logs/*.log
zicab --config policy.toml --daily --compress gzip
```

A single sweep happens per invocation; triggering it is your scheduler's job.

## Rename or truncate

Moving the file aside then signalling the writer is lossless, assuming it knows how to respond. `--signal HUP --pidfile app.pid` does this. Copying the contents and truncating the original works with any program but can lose lines written between the two steps. Choose it with `--copytruncate`; the help text warns about the loss honestly.

## Writers and truncation

Truncation only behaves if the writer opened the file for appending. Otherwise the program keeps writing at its old offset and the file becomes sparse, apparently as large as before. On Linux it inspects the holder's descriptor and alerts you.

## Retention

- `--keep` limits the number of rotated files.
- `--max-age` removes anything older than the given duration.
- A space budget, trimming from the oldest end.

All three can be combined, and whichever is hit first applies.

## Naming

Archives are stamped with the date instead of renumbered, meaning each keeps one stable name and incremental backups stay small.

## Crash safety

Compression writes to a temporary file and renames it once complete, and the uncompressed copy is deleted only afterwards. A lock file prevents two overlapping runs.

## Preview first

`--plan` prints every rename, compression and deletion without doing any of it. Run it after editing retention rules, since a wrong glob combined with a short age limit deletes things you meant to keep.

## Status

Zero indicates full success; one indicates at least one failure, explained on stderr.

## Policy in TOML

Several groups can be described in one TOML file, each with its own pattern, size, retention and signal. Flags take priority temporarily. Empty globs raise a notice, since relocated logs would otherwise swell unnoticed.

## Permissions

The new file is created with the mode and ownership of the old one. Running as root against a directory writable by another user is refused without `--allow-unsafe-dir`, since a planted symbolic link could redirect a privileged truncation to any file.

## Sparing quiet files

Set a floor so idle logs are not rotated into piles of tiny archives. Previously packed files are left as they are.

## Testing a policy

Point it at a scratch folder filled with generated files and compare the plan with what you expected. `--now` overrides the clock, so age limits can be exercised without waiting a week.
