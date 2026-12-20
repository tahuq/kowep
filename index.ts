// Ics merge checks for calendar files (typescript, single file, no dependencies)
import { readFileSync } from "node:fs";

export interface Finding {
  unit: number;
  line: number;
  message: string;
}

interface Block {
  start: number;
  lines: string[];
}

function collectEvents(lines: string[]): Block[] {
  const blocks: Block[] = [];
  let open: Block | null = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    if (line === "BEGIN:VEVENT") {
      open = { start: i + 1, lines: [] };
    }
    if (open !== null) {
      open.lines.push(line);
      if (line === "END:VEVENT") {
        blocks.push(open);
        open = null;
      }
    }
  }
  return blocks;
}

function uidOf(block: Block): string | null {
  const hit = block.lines.find((l) => l.startsWith("UID:"));
  return hit === undefined ? null : hit.slice(4).trim();
}

// Maps the index of an event to the index of the first event with the same text.
function copies(blocks: Block[]): Map<number, number> {
  const firstByBody = new Map<string, number>();
  const dup = new Map<number, number>();
  blocks.forEach((b, i) => {
    const body = b.lines.join("\n");
    const first = firstByBody.get(body);
    if (first === undefined) {
      firstByBody.set(body, i);
    } else {
      dup.set(i, first);
    }
  });
  return dup;
}

function scan(text: string): Finding[] {
  const blocks = collectEvents(text.split(/\r?\n/));
  const dup = copies(blocks);
  const owner = new Map<string, number>();
  const out: Finding[] = [];
  blocks.forEach((b, i) => {
    const unit = i + 1;
    const first = dup.get(i);
    const uid = uidOf(b);
    if (first !== undefined) {
      out.push({ unit, line: b.start, message: `identical copy of event ${first + 1}` });
    } else if (uid === null) {
      out.push({ unit, line: b.start, message: "event has no UID, so it cannot be merged safely" });
    } else {
      const prior = owner.get(uid);
      const isException = b.lines.some((l) => l.startsWith("RECURRENCE-ID"));
      if (prior === undefined) {
        owner.set(uid, i);
      } else if (!isException) {
        out.push({
          unit,
          line: b.start,
          message: `UID ${uid} is already used by event ${prior + 1} with different content`,
        });
      }
    }
    b.lines.forEach((l, j) => {
      const octets = Buffer.byteLength(l, "utf8");
      if (octets > 75) {
        out.push({ unit, line: b.start + j, message: `line is ${octets} octets, fold at 75` });
      }
    });
  });
  return out;
}

export function check(text: string): Finding[] {
  return scan(text).sort((a, b) => {
    if (a.line !== b.line) {
      return a.line - b.line;
    }
    return a.message < b.message ? -1 : a.message > b.message ? 1 : 0;
  });
}

const NAME = "kowep";

function render(f: Finding, file: string): string {
  return `${file}:${f.line}: event ${f.unit}: ${f.message}`;
}

export function run(args: string[]): number {
  const file = args[0];
  if (args.length !== 1 || file === undefined || file.startsWith("--")) {
    console.error("usage: kowep FILE");
    return 2;
  }
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    console.error(`${NAME}: cannot read ${file}`);
    return 2;
  }
  const findings = check(text);
  if (findings.length === 0) {
    console.log(`${NAME}: ok`);
    return 0;
  }
  for (const f of findings) {
    console.log(render(f, file));
  }
  return 1;
}
