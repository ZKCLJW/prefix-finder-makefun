// Fastest Prefix Finder in Node 22 — entry program.
//
// Reads the single case file from /input/<id>.in (or $MAKEFUN_INPUT_DIR)
// and writes the answer to /output/<id>.out (or $MAKEFUN_OUTPUT_DIR).
// Standard input is closed and standard output is not read.
//
// Algorithm: sort the lines, then scan the longest-common-prefix array
// between adjacent lines with a monotone stack (largest-rectangle scan).
// Lines sharing a prefix are contiguous in sorted order, so every
// (count, length) candidate is the minimum LCP over some interval of
// adjacent lines; the stack enumerates each bar's maximal interval.
// Best wins by (count desc, length desc, prefix asc in code-point
// order, which is UTF-8 byte order). Work is linear in the input size
// after the sort; nothing stores every prefix of every line.
//
// A "character" is one Unicode code point. Lines are split at LF; a
// final LF ends the last line and does not start another.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MIN_PREFIX = 8;

// Length, in code points, of the longest common prefix of a and b.
function lcpLength(a: string, b: string): number {
  let ia = 0;
  let ib = 0;
  let n = 0;
  while (ia < a.length && ib < b.length) {
    const ca = a.codePointAt(ia)!;
    const cb = b.codePointAt(ib)!;
    if (ca !== cb) break;
    n++;
    ia += ca > 0xffff ? 2 : 1;
    ib += cb > 0xffff ? 2 : 1;
  }
  return n;
}

// First k code points of s, exactly as they appear (no trimming).
function takeCodePoints(s: string, k: number): string {
  let i = 0;
  let n = 0;
  while (i < s.length && n < k) {
    const cp = s.codePointAt(i)!;
    i += cp > 0xffff ? 2 : 1;
    n++;
  }
  return s.slice(0, i);
}

// Compare two prefixes by code point order (= UTF-8 byte order).
function compareCodePoints(a: string, b: string): number {
  return Buffer.compare(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));
}

function solve(lines: string[]): { prefix: string; count: number } {
  const sorted = [...lines].sort();
  const n = sorted.length;
  if (n < 2) return { prefix: "", count: 0 };

  // lcp[i] = common-prefix length (code points) of sorted[i], sorted[i+1].
  const lcp: number[] = new Array(n - 1);
  for (let i = 0; i < n - 1; i++) {
    lcp[i] = lcpLength(sorted[i], sorted[i + 1]);
  }

  let bestCount = 0;
  let bestLen = 0;
  let bestPrefix = "";

  // Monotone stack over the LCP bars. Popping bar j considers the
  // maximal interval where lcp[j] is the minimum: lines
  // [left, right + 1], count right - left + 2, length lcp[j].
  const stack: number[] = [];
  const m = n - 1;
  for (let i = 0; i <= m; i++) {
    const h = i < m ? lcp[i] : 0;
    while (stack.length > 0 && lcp[stack[stack.length - 1]] >= h) {
      const j = stack.pop()!;
      const height = lcp[j];
      if (height < MIN_PREFIX) continue;
      const left = stack.length > 0 ? stack[stack.length - 1] + 1 : 0;
      const right = i - 1;
      const count = right - left + 2;
      // A candidate that cannot win on (count, length) needs no prefix:
      // count is the primary key, length the secondary, so skip the
      // extraction (and its string allocation) unless it can still win.
      if (count < bestCount) continue;
      if (count === bestCount && height < bestLen) continue;
      const prefix = takeCodePoints(sorted[left], height);
      if (
        count > bestCount ||
        (count === bestCount && height > bestLen) ||
        (count === bestCount &&
          height === bestLen &&
          compareCodePoints(prefix, bestPrefix) < 0)
      ) {
        bestCount = count;
        bestLen = height;
        bestPrefix = prefix;
      }
    }
    if (i < m) stack.push(i);
  }

  if (bestCount < 2 || bestLen < MIN_PREFIX) return { prefix: "", count: 0 };
  return { prefix: bestPrefix, count: bestCount };
}

function main(): void {
  const inDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const files = readdirSync(inDir).filter((f) => f.endsWith(".in"));
  if (files.length !== 1) {
    throw new Error(`expected exactly one .in file in ${inDir}, found ${files.length}`);
  }
  const id = files[0].slice(0, -3);
  const text = readFileSync(join(inDir, files[0]), "utf8");
  // Split at LF. A trailing LF ends the last line; an empty file has no lines.
  const lines = text === "" ? [] : text.split("\n");
  if (lines.length > 0 && text.endsWith("\n")) lines.pop();

  const { prefix, count } = solve(lines);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, `${id}.out`), `${prefix}\n${count}\n`, "utf8");
}

main();
