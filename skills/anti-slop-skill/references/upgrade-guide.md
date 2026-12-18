# Upgrade a vendored installation

Use this procedure for an existing `anti-slop-skill` (or legacy `anti-slop`) vendored installation. Local edits are owned team policy, not drift to overwrite. Every upgrade is a reviewed merge.

## 1. Establish scope and back up local work

1. Locate the active generic and optional Effect plugin entry points through `oxlint.config.ts`, Vite+ config, or any legacy lint configuration. Follow local imports—filenames, directories, and plugin namespaces may differ from upstream.
2. Inspect local rules, helpers, tests, rule options, severities, overrides, ignores, and dependency versions. Read any `UPSTREAM.md` or Git history for provenance.
3. Back up the pre-upgrade state (including staged, unstaged, and untracked files in affected paths) to a separate backup directory outside the merge target. Leave unrelated work untouched—do not auto-stash, reset, or discard it.
4. Clarify whether the user wants all incoming changes, specific rule fixes, or a specific upstream revision. If staging from the currently installed skill bundle, report its exact identity rather than claiming it is latest upstream.

## 2. Stage incoming source and check base availability

Keep three trees strictly separate:

- **Local:** current vendored implementation, including uncommitted edits.
- **Incoming:** pristine upstream snapshot being evaluated.
- **Base:** pristine upstream snapshot from which Local was originally copied, when recoverable.

Stage the bundled assets into a fresh temporary directory using a cross-platform command:

```bash
# Cross-platform Node staging (works on Windows PowerShell, macOS, and Linux)
node -e "import('node:fs').then(fs=>import('node:os').then(os=>import('node:path').then(p=>console.log(fs.mkdtempSync(p.join(os.tmpdir(),'anti-slop-stage-'))))))"
node <skill-directory>/scripts/setup.mjs "<stage-dir>/incoming"
```

Never point `setup.mjs` directly at a live vendored directory during an upgrade.

If the user requested latest upstream or a specific commit, fetch that revision into a separate staging checkout and record the immutable commit SHA.

Recover **Base** only from a verified upstream commit, preserved pristine snapshot, or commit history containing the exact original upstream bytes. A version string, timestamp, or modified local tree is not a base. If no clean base exists, use the **No-base conservative port** flow below.

## 3. Classify and merge changes

Compare rule semantics, diagnostics, helpers (`utils/` vs legacy `shared/`), tests, exports, and configuration—not filenames alone. Map local renames (such as migrating from `anti-slop` to `anti-slop-skill` or `shared/` to `utils/`) before deciding whether a file was added or removed.

### Known base: three-way merge

Compare `base → local` against `base → incoming`:

| Change | Action |
| --- | --- |
| Incoming unchanged | Keep local as-is, including local deletions. |
| Only incoming changed | Review dependencies and behavior, then apply the incoming change. |
| Only local changed | Keep local. |
| Both changed identically | Keep one copy. |
| Both changed differently | Merge compatible changes; ask the user about conflicting policy or diagnostics. |
| Upstream deleted, local modified | Ask whether to keep or retire the local rule. |
| Same new path added on both sides | Reconcile ownership and contents without blindly overwriting. |

A clean text merge does not guarantee semantic compatibility. Always re-check predicates, exceptions, message IDs, options, and exports.

### No base: conservative port

Without a base, a two-way diff cannot tell local customization apart from upstream evolution:
- Compare incoming behavior against local behavior rule-by-rule.
- Port clearly understood fixes and genuinely new rules with focused tests.
- Keep unexplained local differences intact and flag ambiguous conflicts for the user. Never fabricate a common ancestor.

### Apply reviewed edits

- Patch existing files surgically; copy new files only after checking for name collisions and updating helper imports.
- Preserve local-only rules and tests.
- Keep unresolved policy conflicts unapplied and list them explicitly for user sign-off.

## 4. Reconcile configuration and dependencies

- Preserve plugin paths, plugin namespace (keep existing namespace unless the user asked to rename to `anti-slop-skill`), rule severities, options, disabled rules, overrides, ignores, and Effect opt-in choices.
- If migrating from a legacy JSON Oxlint config to `oxlint.config.ts`, carry over every existing plugin, override, ignore pattern, and rule setting verbatim before adding new entries.
- List any newly added rules and proposed severities for user approval unless the user already requested enabling all new rules. Existing disabled rules stay disabled.
- Check whether adopted rules require newer `oxlint` / `@oxlint/plugins` APIs. Keep both packages pinned to the exact same version when updating.

## 5. Verify local and incoming behavior

1. Run existing rule tests and add focused `RuleTester` regressions covering both adopted fixes and preserved local customizations.
2. Exercise the plugin through Oxlint CLI on representative valid and invalid fixtures (remembering that vendored directories are usually ignored by app lint!).
3. Run project lint, typecheck, and full CI checks (or `vp check` for Vite+).
4. Report application lint findings separately from plugin/test failures. Do not touch application code unless authorized.

## 6. Record provenance and report

Update `UPSTREAM.md` beside the vendored entry point with:
- Incoming source identity and base commit used (or explicit `unknown` base status).
- Adopted changes, intentional local deviations, and any deferred/pending decisions.
- Dependency/config changes and verification outcomes.

Only advance the whole-tree baseline when the entire incoming snapshot is reconciled. Remove temporary staging directories you created, but keep the user's pre-upgrade backup until they accept the result.
