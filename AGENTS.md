# Repository guidance

- `src/` is the canonical plugin implementation (`anti-slop-skill` and `anti-slop-skill-effect`).
- `oxlint.config.ts` is the repository Oxlint configuration.
- Keep rules generic and suitable for reuse across repositories. Do not add application-specific names, paths, or exceptions.
- Use Oxlint's ESTree API; do not add another production parser.
- Keep shared helpers under `src/utils/` and Effect-specific helpers under `src/effect/utils/`.
- Add focused RuleTester coverage for semantic rule changes.
- Run `pnpm sync:assets` (or `npm run sync:assets`) after changing production source under `src/`.
- Run `pnpm check` (or `npm run check`) before committing.
