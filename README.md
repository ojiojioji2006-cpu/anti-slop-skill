# anti-slop-skill

[![skills.sh](https://skills.sh/b/ojiojioji2006-cpu/anti-slop-skill)](https://skills.sh/ojiojioji2006-cpu/anti-slop-skill)
[![Oxlint](https://img.shields.io/badge/Oxlint-1.78+-00b894?logo=oxc&logoColor=white)](https://oxc.rs/docs/guide/usage/linter.html)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Opinionated, vendored **Oxlint** rules and an automated **coding-agent skill** that reject low-evidence, low-signal TypeScript and JavaScript patterns—configured cleanly with modern **`oxlint.config.ts`**.

## Why `anti-slop-skill`?

AI-generated and rushed TypeScript code often slips in subtle quality regressions: chained `as unknown as T` assertions, widening known values to `Record<string, unknown>`, redundant `.filter().map()` allocations, quadratic `.reduce()` accumulator copies, `vi.mock()` coupling, ad hoc `typeof` checks, and noisy naming like `UserShape`.

`anti-slop-skill` catches these patterns locally at Oxlint speed with **zero external parser dependencies**:

- **Vendored by design** — Copy the rules straight into your repository (`tools/oxlint/anti-slop-skill/`), inspect every line, and customize policy to fit your team.
- **Modern `oxlint.config.ts` first** — Uses Oxlint's native, auto-discovered TypeScript config with `defineConfig` from `"oxlint"`.
- **Upgraded coding-agent skill** — Handles fresh installs, exact dependency pinning, safe three-way upgrades that preserve local customizations, preset tuning, and violation remediation guidance.
- **Optional Effect architecture plugin** — Keeps Effect-specific rules isolated in `anti-slop-skill-effect` so non-Effect codebases never inherit Effect policy.
- **Self-contained readable spacing** — Includes a vendored, comment-aware padding engine with autofix and no third-party stylistic plugin dependency.

---

## Quick Start (Agent Skill)

Install the skill with the `skills` CLI:

```bash
npx skills add ojiojioji2006-cpu/anti-slop-skill
```

Or specify the skill explicitly / list available skills first:

```bash
npx skills add ojiojioji2006-cpu/anti-slop-skill --skill anti-slop-skill
npx skills add ojiojioji2006-cpu/anti-slop-skill --list
```

Once installed, ask your coding agent (Antigravity, Claude Code, Codex, Cursor, Windsurf, OpenCode, etc.):

- **Fresh install:** *"Install and configure `anti-slop-skill` in this repository using `oxlint.config.ts`."*
- **Safe upgrade:** *"Upgrade `anti-slop-skill` while preserving our local customizations."*
- **Preset tuning:** *"Configure `anti-slop-skill` for schema-free TypeScript (or enable the Effect rule set)."*
- **Audit & fix:** *"Run Oxlint and fix `anti-slop-skill` findings cleanly without weakening types."*

### What the skill does automatically

1. Copies the vendored plugin via `skills/anti-slop-skill/scripts/setup.mjs` (refusing to overwrite existing installations without explicit review).
2. Installs exact, version-pinned `oxlint` and `@oxlint/plugins` dev dependencies matching your existing lockfile or current registry version.
3. Creates or merges `oxlint.config.ts` (or Vite+ `lint` + `fmt.ignorePatterns`), ignoring local agent tooling directories and the vendored plugin.
4. Automatically enables the opt-in `anti-slop-skill-effect` plugin only when `effect` is a direct dependency in `package.json` or explicitly requested.
5. Runs lint and typecheck, then records provenance in `UPSTREAM.md` beside the vendored entry point.

---

## Direct Setup Script (`setup.mjs`)

You can also invoke the zero-dependency installer script directly:

```bash
# Copy plugin to tools/oxlint/anti-slop-skill/
node skills/anti-slop-skill/scripts/setup.mjs

# Copy to a custom destination
node skills/anti-slop-skill/scripts/setup.mjs --dest config/oxlint/anti-slop-skill

# Preview without writing files
node skills/anti-slop-skill/scripts/setup.mjs --dry-run

# Print a ready-to-paste oxlint.config.ts (add --effect for Effect projects)
node skills/anti-slop-skill/scripts/setup.mjs --print-config --effect
```

---

## Manual Configuration (`oxlint.config.ts`)

1. Copy `src/` (excluding `*.test.ts`) into your repository—for example, `tools/oxlint/anti-slop-skill/`. Keep `vendor/eslint-stylistic/LICENSE` and `UPSTREAM.md` intact.
2. Install exact matching versions of `oxlint` and `@oxlint/plugins` as dev dependencies.
3. Register the plugin in **`oxlint.config.ts`**:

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

> [!TIP]
> **Using Vite+?** Place the same `ignorePatterns`, `jsPlugins`, and `rules` under `lint`, and mirror the ignore paths into `fmt.ignorePatterns` so `vp check` never reformats agent skills or vendored plugin files.

### Optional Effect Rules (`anti-slop-skill-effect`)

For repositories using [Effect](https://effect.website/), register the second entry point alongside the generic plugin in `oxlint.config.ts`:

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
    "anti-slop-skill-effect/no-manual-effect-error-tag": "error",
    "anti-slop-skill-effect/no-manual-tag-comparison": "error",
    "anti-slop-skill-effect/no-manual-tagged-construction": "error",
    "anti-slop-skill-effect/no-service-constructor-imports": "error",
    "anti-slop-skill-effect/prefer-effect-match": "error",
  },
});
```

---

## Rules Reference

### Generic Rules (`anti-slop-skill/*`)

| Rule | Purpose | Configurable / Autofix |
| --- | --- | --- |
| `no-array-filter-map` | Rejects adjacent eager `.filter().map()` and `.map().filter()` array passes while allowing lazy iterator pipelines. | — |
| `no-reduce-accumulator-copy` | Rejects non-spread accumulator copies inside reducers (`Object.assign({}, acc, ...)`, `Array.from(acc)`, `concat`, `slice`, etc.); pairs with native `oxc/no-accumulating-spread`. | — |
| `no-chained-type-assertions` | Rejects nested `as` / angle-bracket assertions that fabricate type evidence (`as const` chains remain valid). | — |
| `no-conditional-empty-object-spread` | Rejects `...(cond ? { k } : {})` conditional empty-object spreads. | — |
| `no-known-value-widening` | Rejects widening known values into `unknown`, `object`, `{}`, or open dictionaries—including passing typed values to local `unknown` type predicates. | — |
| `no-module-mocking` | Rejects Vitest/Jest `mock`, `doMock`, and `unstable_mockModule` in favor of real dependency seams. | — |
| `no-object-parameters` | Rejects `object` (and unions/aliases resolving to it) on function parameters. | — |
| `no-reflect-apply` | Rejects global `Reflect.apply` in favor of typed calls. | — |
| `no-reflect-get` | Rejects global `Reflect.get` in favor of typed property access or boundary parsing. | — |
| `no-runtime-typeof` | Requires boundary parsing instead of ad hoc `typeof` narrowing (`typeof x === "undefined"` probes stay allowed). | `{ allowInTypeGuards: boolean }` |
| `no-shape-in-symbol-names` | Rejects case-insensitive `shape` in locally declared symbol names while allowing external members like `schema.shape`. | — |
| `no-unknown-parameters` | Rejects `unknown` on function inputs except `cause` and the exact subject of a type predicate. | — |
| `no-unknown-returns` | Rejects explicit returns resolving to `unknown`, `Promise<unknown>`, or `PromiseLike<unknown>`. | — |
| `no-unknown-type-aliases` | Rejects type aliases resolving to `unknown`. | — |
| `no-unsafe-dictionary-type` | Rejects dictionary values of `unknown`, `any`, `object`, `{}` (generic constraints like `T extends Record<string, unknown>` stay valid). | — |
| `no-widen-then-assert` | Rejects immutable local flows that widen known evidence and later assert it back to a narrower type. | — |
| `require-readable-spacing` | Enforces blank lines around top-level declarations, multiline bindings, control flow/returns, and after blocks while keeping single-line groups, imports, and overloads compact. | Autofix (`oxlint --fix`) |
| `require-safety-comment-for-type-assertion` | Requires a nearby, non-empty invariant comment (`// SAFETY: ...`) before every non-const type assertion. | `{ markers: string[] }` |

### Opt-In Effect Rules (`anti-slop-skill-effect/*`)

| Rule | Purpose |
| --- | --- |
| `no-manual-effect-error-tag` | Rejects manual `_tag` checks inside broad `Effect.catch`, `Effect.catchAll`, and `Effect.catchIf` handlers in favor of `Effect.catchTag` / `Effect.catchReason`. |
| `no-manual-tag-comparison` | Rejects direct `value._tag === "..."` checks and `_tag` switches in favor of `Predicate.isTagged` or `Match`. |
| `no-manual-tagged-construction` | Rejects plain `{ _tag: "..." }` literals in favor of Schema, tagged classes/errors, or `Data.taggedEnum` constructors (`Match.when`/`Match.not` patterns remain allowed). |
| `no-service-constructor-imports` | Rejects relative named `make<Capability>` imports outside `*.test.*` and `*.spec.*` files so runtime callers yield services via Layers. |
| `prefer-effect-match` | Rejects chained literal ternaries over the same expression in favor of Effect's `Match` API. |

> [!NOTE]
> **Analysis boundaries:** All rules operate purely on Oxlint's ESTree and lexical-scope APIs without invoking the TypeScript type checker. Same-file aliases—including block-scoped aliases, forward references, and transparent generic aliases—are resolved; imported cross-file types and signatures are intentionally outside scope.

---

## Rule Examples & Options

<details>
<summary><strong>Performance & Collection Rules</strong> (<code>no-array-filter-map</code>, <code>no-reduce-accumulator-copy</code>)</summary>

```ts
// Rejected by no-array-filter-map
const users: User[] = loadUsers();
const emails = users.filter((u) => u.active).map((u) => u.email);

// Preferred (lazy iterator helpers where supported, or single flatMap / local reducer)
const emails = users
  .values()
  .filter((u) => u.active)
  .map((u) => u.email)
  .toArray();
```

```ts
// Rejected by no-reduce-accumulator-copy
items.reduce((acc, item) => Object.assign({}, acc, { [item.id]: item }), {});
items.reduce((acc, item) => acc.concat([item]), []);

// Preferred (mutate a fresh, locally owned accumulator)
items.reduce((acc, item) => {
  acc.push(item);
  return acc;
}, []);
```

</details>

<details>
<summary><strong>Type Safety & Evidence Rules</strong> (<code>no-known-value-widening</code>, <code>no-chained-type-assertions</code>, <code>no-runtime-typeof</code>, <code>require-safety-comment-for-type-assertion</code>)</summary>

```ts
// Rejected by no-known-value-widening
const handlers: Record<string, Handler> = { start: startHandler };

// Preferred
const handlers = { start: startHandler } satisfies Record<string, Handler>;
```

```ts
// Rejected by require-safety-comment-for-type-assertion
const userId = value as UserId;

// Preferred
// SAFETY: parseUserId validated the identifier format before branding it.
const userId = value as UserId;
```

Customize `no-runtime-typeof` or safety markers directly in `oxlint.config.ts`:

```ts
rules: {
  "anti-slop-skill/no-runtime-typeof": ["error", { allowInTypeGuards: true }],
  "anti-slop-skill/require-safety-comment-for-type-assertion": [
    "error",
    { markers: ["SAFETY", "INVARIANT"] },
  ],
}
```

</details>

<details>
<summary><strong>Effect Architecture Rules</strong> (<code>anti-slop-skill-effect/*</code>)</summary>

```ts
// Rejected by no-manual-effect-error-tag
program.pipe(
  Effect.catch((error) =>
    error._tag === "NotFound" ? recover : Effect.fail(error),
  ),
);

// Preferred
program.pipe(Effect.catchTag("NotFound", () => recover));
```

```ts
// Rejected by prefer-effect-match
const label = kind === "a" ? "A" : kind === "b" ? "B" : "Other";

// Preferred
const label = Match.value(kind).pipe(
  Match.when("a", () => "A"),
  Match.when("b", () => "B"),
  Match.orElse(() => "Other"),
);
```

</details>

<details>
<summary><strong>Readable Spacing</strong> (<code>require-readable-spacing</code>)</summary>

```ts
// Before oxlint --fix
export const first = 1;
/** Documentation stays attached to second. */
export const second = 2;

// After oxlint --fix
export const first = 1;

/** Documentation stays attached to second. */
export const second = 2;
```

Run `oxlint --fix` (or `vp lint --fix`), run your formatter, and lint again to verify idempotency.

</details>

---

## Repository Structure

```text
anti-slop-skill/
├── oxlint.config.ts                 # Modern Oxlint TypeScript configuration
├── package.json                     # Scripts & exact Oxlint/TypeScript tooling
├── tsconfig.json                    # Strict NodeNext TypeScript configuration
├── AGENTS.md                        # Repository contributor & agent guidance
├── .github/workflows/verify.yml     # CI verification workflow
├── scripts/
│   ├── check.mjs                    # Runs lint, tests, typecheck, and asset check
│   ├── run-tests.mjs                # Cross-platform RuleTester & CLI test runner
│   └── sync-assets.mjs              # Syncs src/ into bundled skill assets
├── skills/
│   └── anti-slop-skill/
│       ├── SKILL.md                 # Coding-agent skill entrypoint
│       ├── scripts/setup.mjs        # Zero-dependency vendored plugin installer
│       ├── references/
│       │   ├── presets.md           # oxlint.config.ts & Vite+ templates
│       │   ├── rules-catalog.md     # Agent remediation guide for all rules
│       │   └── upgrade-guide.md     # Safe three-way merge upgrade workflow
│       └── assets/anti-slop-skill/  # Bundled production mirror of src/
└── src/
    ├── index.ts                     # anti-slop-skill plugin entrypoint
    ├── rules/                       # 18 generic rules + RuleTester/CLI suites
    ├── utils/                       # Shared AST & lexical-scope helpers
    ├── effect/
    │   ├── index.ts                 # anti-slop-skill-effect plugin entrypoint
    │   ├── rules/                   # 5 opt-in Effect rules + test suites
    │   └── utils/                   # Tagged-value helpers
    └── vendor/eslint-stylistic/     # Vendored MIT padding engine + provenance
```

---

## Development

Works cleanly with both **pnpm** and **npm**:

```bash
# Install dependencies
pnpm install
# or: npm install

# Run full verification (lint + all 24 test suites + typecheck + asset drift check)
pnpm check
# or: npm run check

# Sync src/ into skills/anti-slop-skill/assets/anti-slop-skill/ after rule edits
pnpm sync:assets
# or: npm run sync:assets
```

`src/` is the canonical source of truth. Always run `sync:assets` after editing production rules and verify with `check` before pushing.

---

## Credits & License

- Built upon the MIT-licensed [anti-slop](https://github.com/dmmulroy/anti-slop) Oxlint ruleset by Dillon Mulroy, customized and modernized for `oxlint.config.ts` and the `anti-slop-skill` workflow.
- The comment-aware spacing engine in [`src/vendor/eslint-stylistic/`](src/vendor/eslint-stylistic/UPSTREAM.md) is vendored from [ESLint Stylistic](https://github.com/eslint-stylistic/eslint-stylistic) under the MIT License.

Released under the [MIT License](LICENSE).
