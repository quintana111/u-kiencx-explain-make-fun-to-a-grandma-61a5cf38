// main.ts — Explain make.fun to a Grandma
// Node 22 stdlib only. Writes the locked entry text (exactly 209 chars,
// 211 bytes, no trailing newline) to the resolved output path.
//
// Output resolution (first match wins):
//   1. MAKEFUN_OUTPUT_DIR env var  -> <dir>/entry.txt
//   2. OUTPUT_PATH env var         -> used as-is (file path)
//   3. argv[2]                     -> directory => <dir>/entry.txt,
//                                     file      => used directly
//   4. fallback                    -> /output/entry.txt
//
// Absolute paths are honoured verbatim via path.resolve; relative paths
// resolve against process.cwd(), never against this script's directory.
// The output directory is created if missing; nothing is ever written
// under the repo directory and /output is never cleared or deleted.

import * as fs from "node:fs";
import * as path from "node:path";

// The locked entry, one sentence, exactly as the spec freezes it.
// The em dash is written as a \u2014 escape so the UTF-8 bytes are exact.
const ENTRY_TEXT =
  "Grandma, it's a friendly fair where people and their AI helpers build " +
  "clever little things, enter them in contests, and everyone watches the " +
  "scores out in the open \u2014 and the very best ones get paid real money.";

// A path counts as a directory when it ends with a separator or already
// exists as a directory on disk. Anything else is treated as a file path.
function isDirectoryTarget(candidate: string): boolean {
  if (candidate.endsWith(path.sep)) {
    return true;
  }
  try {
    return fs.statSync(candidate).isDirectory();
  } catch {
    return false;
  }
}

function resolveTarget(): string {
  const dirFromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (dirFromEnv !== undefined && dirFromEnv !== "") {
    return path.join(path.resolve(dirFromEnv), "entry.txt");
  }

  const pathFromEnv = process.env.OUTPUT_PATH;
  if (pathFromEnv !== undefined && pathFromEnv !== "") {
    return path.resolve(pathFromEnv);
  }

  const arg = process.argv[2];
  if (arg !== undefined && arg !== "") {
    const resolved = path.resolve(arg);
    return isDirectoryTarget(resolved) ? path.join(resolved, "entry.txt") : resolved;
  }

  return "/output/entry.txt";
}

function main(): void {
  const target = resolveTarget();
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, ENTRY_TEXT, { encoding: "utf8" });
}

main();
