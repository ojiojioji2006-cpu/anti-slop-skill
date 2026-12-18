import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "src");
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

function collectTestFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filePath = join(directory, entry.name);
    if (entry.isDirectory()) return collectTestFiles(filePath);
    if (entry.name.endsWith(".test.ts")) return [filePath];
    return [];
  });
}

const tsxCli = resolvePackageBin("tsx");
const testFiles = collectTestFiles(srcDir).sort();

if (testFiles.length === 0) {
  throw new Error("No test files found under src/.");
}

for (const testFile of testFiles) {
  const label = relative(root, testFile).replaceAll("\\", "/");
  const result = spawnSync(process.execPath, [tsxCli, testFile], {
    cwd: root,
    stdio: "inherit",
  });
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    console.error(`FAIL ${label}`);
    process.exit(result.status ?? 1);
  }
  console.log(`PASS ${label}`);
}

console.log(`All ${testFiles.length} test suites passed.`);
