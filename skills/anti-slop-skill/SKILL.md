---
name: anti-slop-skill
description: Install, configure, upgrade, tune, or audit vendored anti-slop-skill Oxlint plugins using oxlint.config.ts. Use when adding strict TypeScript/JavaScript anti-slop rules, migrating legacy JSON Oxlint configs to oxlint.config.ts, upgrading a vendored copy while preserving local edits, or remediating lint findings safely.
---

# anti-slop-skill

`anti-slop-skill` ships vendored, opinionated Oxlint rules that reject low-evidence and low-signal TypeScript and JavaScript patterns. Because the plugin is vendored directly into the target repository, that repository owns its rules, tests, options, and configuration.

## 1. Inspect the repository and choose a path

Before making changes, inspect the target repository:

- Read the repository's agent instructions (`AGENTS.md`, `GEMINI.md`, etc.) and check `git status`.
- Identify the package manager (`pnpm`, `npm`, `yarn`, or `bun`), lockfile, and `oxlint` / `@oxlint/plugins` versions.
- Inspect any existing `oxlint.config.ts`, `oxlint.config.mts`, Vite+ config, or legacy JSON Oxlint config files, and locate any vendored plugin entry points referenced by `jsPlugins` (including renamed or relocated copies).

Select the workflow that matches the user's request:

| Goal | Action |
| --- | --- |
| **Fresh install** (no existing copy) | Follow **Fresh install** below. If the user asked for an upgrade but no existing installation is found, confirm the destination before installing. |
| **Upgrade / merge / migrate** an existing installation | Read [Upgrade a vendored installation](references/upgrade-guide.md) and follow that procedure instead of overwriting the directory. |
| **Choose presets, Effect rules, or tune options** | Read [Configuration presets](references/presets.md) for `oxlint.config.ts` and Vite+ templates. |
| **Audit or remediate lint findings** | Read [Rules catalog & remediation guide](references/rules-catalog.md) before modifying application source. |

## 2. Fresh install

### Step 1: Copy the vendored plugin

Run the bundled setup script from the target repository root:

```bash
node <skill-directory>/scripts/setup.mjs
```

- Default destination: `tools/oxlint/anti-slop-skill/`.
- Pass a custom relative destination (or `--dest <path>`) when the repository already has a tooling convention.
- Preview without writing files using `--dry-run`, or print a tailored `oxlint.config.ts` template using `--print-config` (add `--effect` if the project directly depends on `effect`).
- The script refuses to overwrite an existing destination without `--force`. Route existing installations through [Upgrade a vendored installation](references/upgrade-guide.md).
- Preserve `vendor/eslint-stylistic/LICENSE` and `vendor/eslint-stylistic/UPSTREAM.md`; readability spacing is self-contained and requires no third-party Stylistic dependency.

### Step 2: Install exact matching Oxlint dependencies

Do not rely on memorized version numbers:

1. If the repository already depends on `oxlint`, read the exact resolved version from the package manager or lockfile and install `@oxlint/plugins` pinned to that exact version.
2. If `oxlint` is not yet installed, query `npm view oxlint version` and `npm view @oxlint/plugins version`, then install the same current version of both packages pinned cleanly so upgrades stay in lockstep.
3. Install both `oxlint` and `@oxlint/plugins` as development dependencies for a local-only vendored plugin.
4. Preserve the repository's existing package manager and unrelated dependency ranges.

### Step 3: Configure `oxlint.config.ts` (or Vite+)

Create or merge into `oxlint.config.ts` using `defineConfig` from `"oxlint"`. If the repository still uses a legacy JSON Oxlint config file, preserve every existing setting and migrate it cleanly to `oxlint.config.ts` (or ask if the team requires keeping a legacy config format).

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

Configuration rules:
- Preserve all existing `ignorePatterns` and add any other project-local agent tooling directories discovered in the repo. Never broadly ignore every dot-directory (`.*`), because projects often store owned configs or source under dot-directories.
- Adjust the vendored path in `ignorePatterns` and `jsPlugins` if installed outside `tools/oxlint/anti-slop-skill/`.
- For **Vite+**, merge these fields into `lint.ignorePatterns`, `lint.jsPlugins`, and `lint.rules`, and mirror the ignore patterns into `fmt.ignorePatterns` so `vp check` does not reformat installed agent assets or the vendored plugin.
- **Opt-in Effect rules:** Only when the repository declares `effect` directly in its package manifest (not merely transitively in a lockfile), or when the user explicitly requests Effect rules, register `anti-slop-skill-effect` from `./tools/oxlint/anti-slop-skill/effect/index.ts`. See [Configuration presets](references/presets.md) for the exact snippet.

### Step 4: Verify lint and typecheck

1. Run the repository's lint command (`oxlint` or package script) and TypeScript typecheck (`tsc --noEmit`). For Vite+, run the full `vp check` command.
2. If findings appear in application source, report them clearly. Only modify application code when the user explicitly asked for cleanup or migration.
3. Never silence failures by disabling rules, lowering severities, adding bare `as` assertions, or mechanically laundering types. Follow [Rules catalog & remediation guide](references/rules-catalog.md) for proper fixes.
4. When cleanup is authorized, run `oxlint --fix` (or `vp lint --fix`) for `require-readable-spacing`, run the repository formatter, and re-run lint to verify a second pass produces zero diffs. Keep whitespace fixes separate from semantic refactors.

### Step 5: Record provenance and report

Create `UPSTREAM.md` beside the vendored `index.ts` recording:
- Source repository (`https://github.com/ojiojioji2006-cpu/anti-slop-skill`) and exact source commit/snapshot if verifiable (record `unknown` rather than guessing if unavailable).
- Installed plugin path(s) and whether `anti-slop-skill-effect` was enabled.
- Dependency versions installed (`oxlint` and `@oxlint/plugins`) and any intentional local deviations.

Review the final diff and report the installed path, configuration changes, check results, and any remaining findings.
