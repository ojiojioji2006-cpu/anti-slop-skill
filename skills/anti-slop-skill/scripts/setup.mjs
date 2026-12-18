#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const skillRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(skillRoot, "assets/anti-slop-skill");

function printHelp() {
  console.log(`Usage: node setup.mjs [destination] [options]

Copy the vendored anti-slop-skill Oxlint plugin into a target repository.

Arguments:
  destination       Relative or absolute destination path (default: tools/oxlint/anti-slop-skill)

Options:
  --dest <path>     Explicit destination path
  --effect          Include the opt-in Effect plugin in printed oxlint.config.ts snippet
  --print-config    Print a ready-to-use oxlint.config.ts snippet and exit (no files written unless combined with copy)
  --dry-run         Preview destination and file count without writing any files
  --force           Overwrite an existing destination directory (review local changes first)
  -h, --help        Show this help message`);
}

function collectFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filePath = join(directory, entry.name);
    if (entry.isDirectory()) return collectFiles(filePath);
    return [filePath];
  });
}

function toPosixRelative(fromDir, toPath) {
  const rel = relative(fromDir, toPath).replaceAll("\\", "/");
  if (rel.startsWith(".") || rel.startsWith("/")) return rel;
  return `./${rel}`;
}

function buildConfigSnippet(targetDir, includeEffect) {
  const relDir = toPosixRelative(process.cwd(), targetDir);
  const ignoreDir = relDir.replace(/^\.\//, "");

  const jsPlugins = [
    `    { name: "anti-slop-skill", specifier: "${relDir}/index.ts" },`,
    ...(includeEffect
      ? [`    { name: "anti-slop-skill-effect", specifier: "${relDir}/effect/index.ts" },`]
      : []),
  ];

  const rules = [
    `    "oxc/no-accumulating-spread": "error",`,
    `    "anti-slop-skill/no-array-filter-map": "error",`,
    `    "anti-slop-skill/no-reduce-accumulator-copy": "error",`,
    `    "anti-slop-skill/no-chained-type-assertions": "error",`,
    `    "anti-slop-skill/no-conditional-empty-object-spread": "error",`,
    `    "anti-slop-skill/no-known-value-widening": "error",`,
    `    "anti-slop-skill/no-module-mocking": "error",`,
    `    "anti-slop-skill/no-object-parameters": "error",`,
    `    "anti-slop-skill/no-reflect-apply": "error",`,
    `    "anti-slop-skill/no-reflect-get": "error",`,
    `    "anti-slop-skill/no-runtime-typeof": "error",`,
    `    "anti-slop-skill/no-shape-in-symbol-names": "error",`,
    `    "anti-slop-skill/no-unknown-parameters": "error",`,
    `    "anti-slop-skill/no-unknown-returns": "error",`,
    `    "anti-slop-skill/no-unknown-type-aliases": "error",`,
    `    "anti-slop-skill/no-unsafe-dictionary-type": "error",`,
    `    "anti-slop-skill/no-widen-then-assert": "error",`,
    `    "anti-slop-skill/require-readable-spacing": "error",`,
    `    "anti-slop-skill/require-safety-comment-for-type-assertion": "error",`,
    ...(includeEffect
      ? [
          `    "anti-slop-skill-effect/no-manual-effect-error-tag": "error",`,
          `    "anti-slop-skill-effect/no-manual-tag-comparison": "error",`,
          `    "anti-slop-skill-effect/no-manual-tagged-construction": "error",`,
          `    "anti-slop-skill-effect/no-service-constructor-imports": "error",`,
          `    "anti-slop-skill-effect/prefer-effect-match": "error",`,
        ]
      : []),
  ];

  return [
    `import { defineConfig } from "oxlint";`,
    ``,
    `export default defineConfig({`,
    `  ignorePatterns: [`,
    `    ".agent/**",`,
    `    ".agents/**",`,
    `    ".claude/**",`,
    `    ".codex/**",`,
    `    ".continue/**",`,
    `    ".cursor/**",`,
    `    ".gemini/**",`,
    `    ".opencode/**",`,
    `    ".pi/**",`,
    `    ".roo/**",`,
    `    ".windsurf/**",`,
    `    "${ignoreDir}/**",`,
    `  ],`,
    `  jsPlugins: [`,
    ...jsPlugins,
    `  ],`,
    `  rules: {`,
    ...rules,
    `  },`,
    `});`,
  ].join("\n");
}

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  printHelp();
  process.exit(0);
}

let destinationArg;
let force = false;
let dryRun = false;
let printConfigOnly = false;
let includeEffect = false;

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--force") {
    force = true;
  } else if (arg === "--dry-run") {
    dryRun = true;
  } else if (arg === "--print-config") {
    printConfigOnly = true;
  } else if (arg === "--effect") {
    includeEffect = true;
  } else if (arg === "--dest") {
    const nextArg = args[i + 1];
    if (!nextArg || nextArg.startsWith("-")) {
      console.error("Missing path argument after --dest.");
      process.exit(1);
    }
    destinationArg = nextArg;
    i += 1;
  } else if (arg.startsWith("--dest=")) {
    destinationArg = arg.slice("--dest=".length);
  } else if (arg.startsWith("-")) {
    console.error(`Unknown option: ${arg}`);
    printHelp();
    process.exit(1);
  } else if (!destinationArg) {
    destinationArg = arg;
  }
}

const target = resolve(process.cwd(), destinationArg ?? "tools/oxlint/anti-slop-skill");

if (printConfigOnly) {
  console.log(buildConfigSnippet(target, includeEffect));
  process.exit(0);
}

if (!existsSync(source)) {
  console.error(`Bundled plugin source not found at ${source}.`);
  process.exit(1);
}

const sourceFiles = collectFiles(source);

if (dryRun) {
  console.log(`[dry-run] Would copy ${sourceFiles.length} files from ${source}`);
  console.log(`[dry-run] Destination: ${target}`);
  console.log(`[dry-run] Exists already: ${existsSync(target) ? "yes" : "no"}`);
  console.log("\nSuggested oxlint.config.ts:\n");
  console.log(buildConfigSnippet(target, includeEffect));
  process.exit(0);
}

if (existsSync(target) && !force) {
  console.error(
    `Refusing to overwrite ${target}. Use the upgrade procedure in references/upgrade-guide.md, or re-run with --force only after reviewing existing local changes.`,
  );
  process.exit(1);
}

mkdirSync(dirname(target), { recursive: true });
cpSync(source, target, { recursive: true, force });

const requiredProvenance = [
  join(target, "vendor/eslint-stylistic/LICENSE"),
  join(target, "vendor/eslint-stylistic/UPSTREAM.md"),
];
for (const provenanceFile of requiredProvenance) {
  if (!existsSync(provenanceFile)) {
    console.error(`Expected vendored provenance file is missing: ${provenanceFile}`);
    process.exit(1);
  }
}

console.log(`Copied anti-slop-skill (${sourceFiles.length} files) to ${target}`);
console.log(`Register in oxlint.config.ts: ${toPosixRelative(process.cwd(), join(target, "index.ts"))}`);
if (includeEffect) {
  console.log(`Optional Effect plugin: ${toPosixRelative(process.cwd(), join(target, "effect/index.ts"))}`);
}
