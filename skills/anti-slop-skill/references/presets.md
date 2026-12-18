# Configuration presets (`oxlint.config.ts`)

Use these templates as starting points when configuring `anti-slop-skill`. Always merge into existing project settings rather than replacing existing ignores, plugins, or overrides.

## 1. Standard Generic Preset (`oxlint.config.ts`)

Enables all 18 generic rules plus native `oxc/no-accumulating-spread`:

```ts
import { defineConfig } from "oxlint";

export default defineConfig({
  ignorePatterns: [
    ".agent/**",
    ".agents/**",
    ".claude/**",
    ".codex/**",
    ".continue/**",
    ".cursor/**",
    ".gemini/**",
    ".opencode/**",
    ".pi/**",
    ".roo/**",
    ".windsurf/**",
    "tools/oxlint/anti-slop-skill/**",
  ],
  jsPlugins: [
    {
      name: "anti-slop-skill",
      specifier: "./tools/oxlint/anti-slop-skill/index.ts",
    },
  ],
  rules: {
    "oxc/no-accumulating-spread": "error",
    "anti-slop-skill/no-array-filter-map": "error",
    "anti-slop-skill/no-reduce-accumulator-copy": "error",
    "anti-slop-skill/no-chained-type-assertions": "error",
    "anti-slop-skill/no-conditional-empty-object-spread": "error",
    "anti-slop-skill/no-known-value-widening": "error",
    "anti-slop-skill/no-module-mocking": "error",
    "anti-slop-skill/no-object-parameters": "error",
    "anti-slop-skill/no-reflect-apply": "error",
    "anti-slop-skill/no-reflect-get": "error",
    "anti-slop-skill/no-runtime-typeof": "error",
    "anti-slop-skill/no-shape-in-symbol-names": "error",
    "anti-slop-skill/no-unknown-parameters": "error",
    "anti-slop-skill/no-unknown-returns": "error",
    "anti-slop-skill/no-unknown-type-aliases": "error",
    "anti-slop-skill/no-unsafe-dictionary-type": "error",
    "anti-slop-skill/no-widen-then-assert": "error",
    "anti-slop-skill/require-readable-spacing": "error",
    "anti-slop-skill/require-safety-comment-for-type-assertion": "error",
  },
});
```

## 2. Schema-Free TypeScript Tuning

For repositories without a schema library (like Zod, Valibot, or Effect Schema) that write dedicated boundary type guards, or teams with custom invariant comment prefixes:

```ts
rules: {
  "anti-slop-skill/no-runtime-typeof": [
    "error",
    { allowInTypeGuards: true },
  ],
  "anti-slop-skill/require-safety-comment-for-type-assertion": [
    "error",
    { markers: ["SAFETY", "INVARIANT"] },
  ],
}
```

## 3. Effect Architecture Opt-In (`anti-slop-skill-effect`)

Add this only when `effect` is a direct dependency in `package.json` or explicitly requested:

```ts
import { defineConfig } from "oxlint";

export default defineConfig({
  jsPlugins: [
    {
      name: "anti-slop-skill",
      specifier: "./tools/oxlint/anti-slop-skill/index.ts",
    },
    {
      name: "anti-slop-skill-effect",
      specifier: "./tools/oxlint/anti-slop-skill/effect/index.ts",
    },
  ],
  rules: {
    // ...generic rules above
    "anti-slop-skill-effect/no-manual-effect-error-tag": "error",
    "anti-slop-skill-effect/no-manual-tag-comparison": "error",
    "anti-slop-skill-effect/no-manual-tagged-construction": "error",
    "anti-slop-skill-effect/no-service-constructor-imports": "error",
    "anti-slop-skill-effect/prefer-effect-match": "error",
  },
});
```

## 4. Vite+ Unified Config (`vite.config.ts`)

Place the same `ignorePatterns`, `jsPlugins`, and `rules` under `lint`, and mirror the ignore paths into `fmt.ignorePatterns`:

```ts
const sharedIgnores = [
  ".agent/**",
  ".agents/**",
  ".claude/**",
  ".codex/**",
  ".continue/**",
  ".cursor/**",
  ".gemini/**",
  ".opencode/**",
  ".pi/**",
  ".roo/**",
  ".windsurf/**",
  "tools/oxlint/anti-slop-skill/**",
];

export default defineConfig({
  fmt: {
    ignorePatterns: [...sharedIgnores],
  },
  lint: {
    ignorePatterns: [...sharedIgnores],
    jsPlugins: [
      {
        name: "anti-slop-skill",
        specifier: "./tools/oxlint/anti-slop-skill/index.ts",
      },
    ],
    rules: {
      // ...rules from Preset 1 (and optionally Preset 3)
    },
  },
});
```

## 5. Migrating from a Legacy JSON Oxlint Config

1. Read every key (`plugins`, `categories`, `env`, `globals`, `settings`, `ignorePatterns`, `overrides`, `jsPlugins`, `rules`) from the existing JSON config.
2. Convert them into `oxlint.config.ts` wrapped in `defineConfig({ ... })` from `"oxlint"`.
3. Merge the `anti-slop-skill` ignores, plugin entry, and rules into `oxlint.config.ts`.
4. Remove the legacy JSON config file after confirming `oxlint` auto-discovers `oxlint.config.ts` and all checks pass.
