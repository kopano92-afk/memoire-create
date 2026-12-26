import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

// On a Mac or Windows computer "./Cover" also finds cover.js, so the build picks the wrong file.
test("no two code files in a folder differ only in capitals or ending", () => {
  const src = fileURLToPath(new URL("../src", import.meta.url));
  const seen = new Map();
  const clashes = [];
  for (const file of readdirSync(src, { recursive: true })) {
    if (!/\.(mjs|js|mts|ts|jsx|tsx|json)$/.test(file)) continue;
    const name = path.join(path.dirname(file), path.parse(file).name).toLowerCase();
    if (seen.has(name)) clashes.push(`${seen.get(name)} and ${file}`);
    seen.set(name, file);
  }
  assert.deepEqual(clashes, []);
});
