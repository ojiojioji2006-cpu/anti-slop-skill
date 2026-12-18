import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

function resolvePackageBin(packageName, binName = packageName) {
  const packageJsonPath = require.resolve(`${packageName}/package.json`);
  const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8"));
  const binEntry = typeof packageJson.bin === "string"
    ? packageJson.bin
    : packageJson.bin?.[binName];
  if (!binEntry) {
    throw new Error(`Could not resolve binary "${binName}" from package "${packageName}".`);
  }
  return resolve(dirname(packageJsonPath), binEntry);
}

const steps = [
  {
    name: "lint",
    args: [resolvePackageBin("oxlint"), "src"],
  },
  {
    name: "test",
    args: [join(root, "scripts/run-tests.mjs")],
  },
  {
    name: "typecheck",
    args: [resolvePackageBin("typescript", "tsc"), "--noEmit"],
  },
  {
    name: "check:assets",
    args: [join(root, "scripts/sync-assets.mjs"), "--check"],
  },
];

for (const step of steps) {
  console.log(`\n==> Running ${step.name}...`);
  const result = spawnSync(process.execPath, step.args, {
    cwd: root,
    stdio: "inherit",
  });
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    console.error(`Step "${step.name}" failed with exit code ${result.status ?? 1}.`);
    process.exit(result.status ?? 1);
  }
}

console.log("\nAll verification checks passed.");
