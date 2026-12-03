// The One-Line Laugh-Off — u-kangdanker-the-one-line-laugh-off-2ad8b2c9.
//
// Writes a single funny line — what a smartwatch concludes when its
// owner says they are resting — to $MAKEFUN_OUTPUT_DIR/entry.txt (or
// /output/entry.txt by default, ./output/entry.txt if /output is not
// writable). The joke turns on one reframing: "resting" read back as
// "giving up", so the twist lands in the last three words.
// Deterministic: the line is a literal in this file, no network, no
// randomness, no clock, no reads from outside the repository.

import { chmodSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY: string = "I told my smartwatch I was resting and it logged it as giving up.";

function resolveOutDir(): string {
  const envDir: string | undefined = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir) {
    return envDir;
  }
  for (const candidate of ["/output", "./output"]) {
    try {
      mkdirSync(candidate, { recursive: true });
      const probe: string = join(candidate, ".write-test");
      writeFileSync(probe, "", "utf-8");
      unlinkSync(probe);
      return candidate;
    } catch {
      continue;
    }
  }
  return "./output";
}

function main(): void {
  const text: string = ENTRY;
  // Built-in self-checks (gate: UTF-8 text, 1-200 chars, not only
  // whitespace, single line, no trailing newline).
  if (typeof text !== "string") {
    throw new Error("entry must be a string");
  }
  if (text.length < 1 || text.length > 200) {
    throw new Error(`entry is ${text.length} chars, must be 1-200`);
  }
  if (!text.trim()) {
    throw new Error("entry must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  Buffer.from(text, "utf-8"); // must be valid UTF-8
  const outDir: string = resolveOutDir();
  mkdirSync(outDir, { recursive: true });
  const path: string = join(outDir, "entry.txt");
  writeFileSync(path, text, "utf-8");
  // Leave the output readable by every user (the grader reads /output
  // as another user): file 0644.
  chmodSync(path, 0o644);
  // Read it back and verify byte-for-byte what was written.
  const back: string = readFileSync(path, "utf-8");
  if (back !== text) {
    throw new Error("read-back mismatch");
  }
  if (Buffer.byteLength(back, "utf-8") !== Buffer.byteLength(text, "utf-8")) {
    throw new Error("read-back byte length mismatch");
  }
}

main();
