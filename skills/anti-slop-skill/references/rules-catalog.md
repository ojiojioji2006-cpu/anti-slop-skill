# Rules catalog & safe remediation guide

All rules use Oxlint's ESTree and lexical-scope APIs (no cross-file TypeScript type checker). Same-file aliases—including block-scoped aliases, forward references, and transparent generic aliases—are resolved; imported signatures are not inferred.

When fixing violations, **never** disable rules inline, lower severity, cast through `any`/`unknown`, or rename types to hide weak contracts. Fix the underlying pattern.

## Generic rules (`anti-slop-skill/*`)

| Rule | What it rejects | Safe fix pattern |
| --- | --- | --- |
| `oxc/no-accumulating-spread` *(native companion)* | Spreading an accumulator inside `reduce` or loops (`[...acc, item]`, `{ ...acc, [k]: v }`). | Mutate a fresh local accumulator (`acc.push(item)`, `acc[k] = v`) and return `acc`. |
| `no-array-filter-map` | Adjacent eager `array.filter(...).map(...)` or `array.map(...).filter(...)` chains. | Use lazy iterator helpers (`arr.values().filter(...).map(...).toArray()`) when the target runtime supports them, or a single `flatMap` / locally mutating reducer. Verify callback order, indexes, sparse arrays, and `thisArg`. |
| `no-reduce-accumulator-copy` | Non-spread accumulator copies inside reducers (`Object.assign({}, acc, ...)`, `Array.from(acc)`, `acc.concat(...)`, `acc.slice()`, `toSpliced`, `toSorted`, `toReversed`, `with`). | Mutate a fresh, locally owned initial accumulator in place (`acc.push(x)`, `Object.assign(acc, x)`) and return `acc`. |
| `no-chained-type-assertions` | Nested `as` / angle-bracket assertions (`x as unknown as Target`) that fabricate type evidence (`as const` chains remain valid). | Parse/validate at the boundary or fix the upstream type instead of double-casting. |
| `no-conditional-empty-object-spread` | `...(cond ? { key } : {})` spreads used to omit properties (intentionally no autofix). | Build the object explicitly with an `if (cond) obj.key = value` or helper that preserves exact property omission semantics (do not blindly assign `undefined`). |
| `no-known-value-widening` | Widening known values into `unknown`, `object`, `{}`, or open `Record<string, ...>` targets, including passing already-typed values into local `unknown` type predicates. | Preserve inferred types, use `satisfies Record<string, T>` instead of annotating `: Record<string, T>`, and run type predicates at the unparsed `unknown` boundary only. |
| `no-module-mocking` | `vi.mock`, `jest.mock`, `doMock`, `unstable_mockModule`. | Inject real dependency seams (interfaces, factory parameters, Layers, or local fakes/stubs passed via arguments). |
| `no-object-parameters` | `object` (and unions/aliases resolving to `object`) in function parameters. | Define a concrete interface, discriminated union, or constrained generic type parameter. |
| `no-reflect-apply` | Global `Reflect.apply(...)`. | Call the typed function directly or narrow the callable contract. |
| `no-reflect-get` | Global `Reflect.get(...)`. | Use typed property access or parse dynamic boundary data through a schema/validator. |
| `no-runtime-typeof` | Ad hoc `typeof x === "..."` narrowing (`typeof x === "undefined"` existence probes remain allowed). | Parse external inputs at boundaries with a schema/decoder. In schema-free codebases, enable `{ allowInTypeGuards: true }` and isolate `typeof` checks inside dedicated type predicate / assertion functions. |
| `no-shape-in-symbol-names` | Case-insensitive `shape` substring in locally declared symbol names (`UserShape`, `buildShape`). External member reads like `schema.shape` stay allowed. | Name the domain concept directly (`User`, `UserInput`, `UserRecord`, `UserSchema`). |
| `no-unknown-parameters` | `unknown` (or unions containing `unknown`) in function inputs, except the explicit `cause` parameter convention and the exact subject parameter of a type predicate. | Parse inputs at the boundary before calling internal functions, or accept a typed contract / generic parameter. |
| `no-unknown-returns` | Explicit return types resolving to `unknown`, `Promise<unknown>`, or `PromiseLike<unknown>`. | Return a parsed domain type, discriminated union, or generic result. |
| `no-unknown-type-aliases` | Type aliases resolving to `unknown` (`type External = unknown`). | Replace with a concrete union, branded type, or parsed domain model. |
| `no-unsafe-dictionary-type` | Dictionary value types of `unknown`, `any`, `object`, `{}`, or equivalents (`Record<string, unknown>`, `{ [k: string]: object }`). Generic constraints like `T extends Record<string, unknown>` remain valid. | Narrow the value type (`Record<string, JsonValue>`, `Record<string, string>`, or a structured interface). |
| `no-widen-then-assert` | Immutable local flow widening a known type to `unknown`/`any`/`object`/broad record and later asserting it back (`as NarrowType`). | Keep the original typed variable instead of widening and re-asserting. |
| `require-readable-spacing` | Missing blank lines around top-level declarations, multiline bindings, control-flow/returns, and after blocks (keeps compact single-line binding groups, imports, and overloads together; never removes blank lines). | Run `oxlint --fix`, then your formatter, then re-lint to confirm stability. |
| `require-safety-comment-for-type-assertion` | Non-const type assertion without an immediate non-empty `// SAFETY: <reason>` (or configured marker) comment. | Remove the assertion if unnecessary; otherwise document the exact runtime invariant immediately above the assertion (`// SAFETY: ...`). |

## Opt-in Effect rules (`anti-slop-skill-effect/*`)

| Rule | What it rejects | Safe fix pattern |
| --- | --- | --- |
| `no-manual-effect-error-tag` | Manual `_tag` comparisons/switches inside `Effect.catch`, `Effect.catchAll`, or `Effect.catchIf`. | Use `Effect.catchTag`, `Effect.catchTags`, `Effect.catchReason`, or `Effect.catchReasons`. |
| `no-manual-tag-comparison` | Direct `value._tag === "..."` checks or `switch (value._tag)`. | Use `Predicate.isTagged("Tag")(value)` or `Match.value(value).pipe(Match.tag(...))`. |
| `no-manual-tagged-construction` | Plain object literals with `_tag: "..."` (`Match.when` and `Match.not` patterns remain allowed). | Construct via Schema, `Data.TaggedClass` / `Data.TaggedError`, or `Data.taggedEnum` constructors (`Ready.make(...)`, `new NotFound(...)`). |
| `no-service-constructor-imports` | Importing `make<Capability>` from relative modules outside `*.test.*` and `*.spec.*`. | Import the owning `Layer` and yield the contextual service in Effect. |
| `prefer-effect-match` | Chained literal ternaries over the same expression (`kind === "a" ? ... : kind === "b" ? ... : ...`). | Replace with `Match.value(kind).pipe(Match.when(...), Match.orElse(...))`. |
