import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "src");
const destination = join(root, "skills/anti-slop-skill/assets/anti-slop-skill");
const check = process.argv.includes("--check");

function collectFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filePath = join(directory, entry.name);
    if (entry.isDirectory()) return collectFiles(filePath);
    if (entry.name.endsWith(".test.ts")) return [];
    // License and provenance files are part of the shipped distribution too.
    return [filePath];
  });
}

if (check) {
  const expected = collectFiles(source).map((filePath) => relative(source, filePath)).sort();
  const actual = existsSync(destination)
    ? collectFiles(destination).map((filePath) => relative(destination, filePath)).sort()
    : [];
  if (JSON.stringify(expected) !== JSON.stringify(actual)) {
    throw new Error("Skill assets differ from src; run `pnpm sync:assets` (or `npm run sync:assets`).");
  }
  for (const filePath of expected) {
    if (readFileSync(join(source, filePath), "utf8") !== readFileSync(join(destination, filePath), "utf8")) {
      throw new Error(`${filePath} differs from its skill asset; run \`pnpm sync:assets\` (or \`npm run sync:assets\`).`);
    }
  }
  console.log(`Skill assets match src (${expected.length} files).`);
} else {
  rmSync(destination, { recursive: true, force: true });
  mkdirSync(destination, { recursive: true });
  cpSync(source, destination, {
    recursive: true,
    filter: (filePath) => !filePath.endsWith(".test.ts"),
  });
  const syncedCount = collectFiles(destination).length;
  console.log(`Synced ${syncedCount} files to ${relative(root, destination)}.`);
}
