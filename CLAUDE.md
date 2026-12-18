# tsv.fuz.dev

> website for tsv, precise language tools for TypeScript/JS, CSS, and Svelte in Rust

tsv.fuz.dev is the public website for the tsv tool — landing page, benchmarks, parse conformance, docs, and an interactive playground. Built with SvelteKit + fuz stack, statically deployed.

For coding conventions, see Skill(fuz-stack).

## Gro commands

```bash
gro check     # typecheck, test, gen --check, format check (run before committing)
gro typecheck # typecheck only (faster iteration)
gro test      # run tests with vitest
gro build     # build for production (static adapter)
gro deploy    # build, commit, and push to deploy branch
gro sync      # regenerate files and run svelte-kit sync
```

## Key dependencies

- Svelte 5 - component framework with runes
- SvelteKit - application framework with static adapter
- fuz_css (`@fuzdev/fuz_css`) - semantic-first CSS framework and design system
- fuz_ui (`@fuzdev/fuz_ui`) - UI components, theming, docs system
- fuz_util (`@fuzdev/fuz_util`) - utility functions
- fuz_code (`@fuzdev/fuz_code`) - syntax highlighting
- Gro (`@fuzdev/gro`) - build system and task runner
- tsv (via Gro) - code formatting
- mdz (`@fuzdev/mdz`) - markdown preprocessor wired into the `sveltekit({...})` plugin options in `vite.config.ts`
- `@fuzdev/tsv-wasm` - tsv's formatter, parser, type stripper, and import lister as wasm; powers the playground, loaded lazily in the browser

Note: `@fuzdev/tsv-wasm` is loaded only on `/docs/playground` via a browser-only dynamic `import()`, so the wasm (over a megabyte gzipped) never weighs down `/docs` or the prerendered pages.

Note: `@webref/css`, `zimmerframe`, and `@sveltejs/acorn-typescript` come in through `@fuzdev/fuz_css`'s `dependencies`, so they aren't listed here. `@fuzdev/blake3-wasm`, `@fuzdev/fuz_schema`, `esm-env`, `@types/estree`, and `@types/node` are peers of `@fuzdev/fuz_util` (`@fuzdev/fuz_schema` and `esm-env` required, the rest optional), and gro requires `@fuzdev/fuz_schema` too; `esm-env` and `@types/estree` are optional peers of `@fuzdev/mdz` and `esm-env` of `@fuzdev/fuz_ui`, and `tslib` backs `tsconfig.json`'s `importHelpers` — of these only `@fuzdev/fuz_schema` is imported here directly, for `formatter_benchmark_data.ts`'s schemas, read at gen and test time and as erased types by the page.

## Scope

tsv.fuz.dev is the public face of the tsv tool:

- Landing page (home) with links to benchmarks and docs
- Benchmarks page with bar charts and tables, and a language-support matrix of the tools compared
- Docs section (introduction, playground, benchmarks, conformance)
- Conformance page with per-corpus-source parse-coverage tables over edge-case test suites, must-reject tables (how much of each reject set each parser refuses), and a `Test corpus` section on how each source was chosen
- Interactive playground (`/docs/playground`) — edit a deliberately-unformatted Svelte example in a syntax-highlighted editor (fuz_code's `CodeTextarea`); the formatted output below it updates live and the parsed AST follows on a short idle, span-only by default with a `{locations: true}` checkbox; runs `@fuzdev/tsv-wasm` as lazily-loaded wasm
- Theme controls via fuz_ui's `ThemeRoot` in the root layout (no separate about/settings page)
- Shows install instructions: the `fuzdev.tsv-format` VS Code extension, then the native `@fuzdev/tsv` (prebuilt N-API addon for Node/Bun, ships the `tsv` CLI), then `@fuzdev/tsv-wasm` (universal, same `tsv` CLI) and the format/parse subsets

### What tsv.fuz.dev does NOT include (yet)

- Authentication or backend
- Standalone native-binary downloads (the introduction links tsv's GitHub Releases, which attach the CLI binaries, rather than hosting them)

## Routes

```
src/
├── routes/
│   ├── +page.svelte          # Home: hero, links to docs and benchmarks
│   ├── +layout.svelte        # Root layout: fuz_css/fuz_code CSS, ThemeRoot, SiteState
│   ├── +layout.ts            # prerender: true, ssr: true
│   ├── style.css             # global styles (currently empty of rules)
│   ├── library.ts            # builds library_json from virtual:svelte-docinfo + pkg.json
│   └── docs/
│       ├── +layout.svelte    # Docs layout (Docs wrapper; sets library_context and the per-page title)
│       ├── +page.svelte      # Docs index (DocsContent)
│       ├── tomes.ts          # Docs structure (introduction, playground, benchmarks, conformance)
│       ├── introduction/     # Introduction page (install + usage; code samples in introduction_examples.ts)
│       ├── playground/       # Interactive playground (Playground.svelte + playground_example.ts + playground_ast.ts, the AST pane's JSON; lazy @fuzdev/tsv-wasm)
│       ├── conformance/      # Parse-conformance page: its report (conformance.json + conformance.ts), conformance_data.ts, ConformanceTable.svelte and RejectionTable.svelte; builds on the benchmarks modules
│       └── benchmarks/       # Benchmarks page: its JSON reports, the benchmark_*.ts / benchmarks_*.ts modules, the .gen.json.ts for the CLI harness, and the Benchmarks*.svelte visualizations (see Benchmarks below)
└── test/
    ├── benchmark_data.test.ts       # unit tests for the per-runtime derivations (groups, stability, corpus, sweeps)
    ├── benchmark_data.shape.test.ts # shape gates over the committed per-runtime report
    ├── benchmark_data.prose.test.ts # gates the ratio, direction, and count claims the benchmarks page's prose quotes
    ├── conformance_data.test.ts     # unit tests for the conformance grouping and per-source matrices
    ├── conformance_data.shape.test.ts # shape gates over the committed conformance report, its reject sets included
    ├── conformance_data.prose.test.ts # gates the data-dependent claims the conformance page's prose makes
    ├── benchmark_sizes.test.ts      # unit tests for the binary-size target and capability grouping
    ├── benchmark_sizes.shape.test.ts # shape gates over the committed report's binary sizes, and the tldr's like-for-like size claim
    ├── benchmark_tools.test.ts      # unit tests for the language-support matrix's timed marks
    ├── benchmark_tools.shape.test.ts # gates the matrix's rows against the reports: every timed row and CLI row listed, every timed capability stated, every CLI scenario mapped to a column
    ├── benchmark_cross_runtime.test.ts # unit tests for the combined-report derivations
    ├── benchmark_cross_runtime.shape.test.ts # shape gates over the committed combined report
    ├── benchmark_display.test.ts    # unit tests for the value formatters and row labels
    ├── benchmark_baseline.test.ts   # unit tests for the hover-to-rebaseline ratio math
    ├── benchmarks_cli.test.ts       # unit tests for the CLI report shaping and claim helpers
    ├── benchmarks_cli.shape.test.ts # shape gates over the CLI-harness data as the page consumes it, and its machine and versions against the in-process report's
    ├── benchmark_test_helpers.ts    # fixture factories the benchmark tests share
    └── formatter_benchmark_data.test.ts # the harness report's validation
```

## Benchmarks

Four JSON reports the pages read, three copied verbatim from `tsv` and one
generated from a verbatim copy of the sibling CLI harness's report. All but the
conformance report live in `src/routes/docs/benchmarks/`; it lives with its page
in `src/routes/docs/conformance/`, which shares the per-runtime report types and
the display helpers.

| committed file | source |
| --- | --- |
| `benchmarks.json` | tsv's `benches/js/results/report.node.json` (per-runtime Node report) |
| `benchmarks_cross_runtime.json` | tsv's composed `report.json` |
| `../conformance/conformance.json` | tsv's `report.conformance.node.json` (parse coverage) |
| `formatter_results.json` | ../oxc-bench-formatter's `results.json` (CLI harness) |
| `benchmarks_formatters.json` | `gro gen`, from `formatter_results.json` |

### Refreshing

```bash
# tsv reports: in ~/dev/tsv (runs deno/node/bun, builds artifacts), then here
npm run bench
npm run update-benchmarks

# CLI harness: in ~/dev/oxc-bench-formatter (rewrites its README and results.json,
# timing the npm-installed @fuzdev/tsv its lockfile pins), then here
pnpm run update-readme
npm run update-benchmarks
gro gen
```

`update-benchmarks` copies all four source reports, hardcoded to `../tsv` and
`../oxc-bench-formatter` — if the reports were generated in a different worktree,
copy them into those checkouts (or copy manually) first. Gro's formatter leaves
JSON untouched, so the copies stay byte-identical, and the `*.shape.test.ts` files
gate the tsv reports' shape.
Those tests pin each report's `version` exactly, so the types in
`benchmark_data.ts` and `benchmark_cross_runtime.ts` describe the current report
only — re-pin and update the types together on a bump.

`benchmarks_formatters.gen.json.ts` validates `formatter_results.json` against
`formatter_benchmark_data.ts`'s fuz_schema schemas and keeps only the scenarios
tsv participates in (it has no JSX/TSX parser). It reads only the in-project copy,
so gen needs no read grant outside the project; a report that doesn't validate
fails the task, naming its path.
A drift that still validates but renames a scenario is caught on the site side:
every key in `benchmarks_cli.ts`'s `SCENARIO_COPY` must resolve to generated
data, and a test asserts it.

The page states the machine and tool versions once, in the Benchmarking details
section, from tsv's report. `benchmarks_cli.shape.test.ts` holds the harness's
own `machine` and `versions` to it (CPU, OS/arch, Node, and every tool both
time), so refresh the two on the same setup — a one-sided refresh fails there.

### The CLI comparison

The harness is a fork of Oxc's `bench-formatter` that adds tsv, benching it
against Prettier, Biome, Oxfmt, Bun's `bun fmt`, and (on Svelte) rsvelte-fmt,
all timed through their npm bins except `bun fmt`, which runs as the Bun executable
itself. The page reads that `bun-fmt` row against the bare binary, one reading per
scenario (`cli_bare_readings`), never against the dispatcher row.

tsv gets two rows wherever it faces another tool: `tsv-npm`
(displayed as `tsv via Node dispatcher`), the `@fuzdev/tsv` Node dispatcher —
the like-for-like row, never a competitor — and the bare `tsv` binary. The
page's headline CLI claims lead with the dispatcher ratios and have no fallback for a report without that row; the prose test
requires them to resolve. A tsv-only delivery scenario (binary vs dispatcher vs
`@fuzdev/tsv-wasm`) is flagged `tsv_only` so "every other tool" claims skip it.
A scenario renders only once it has a `SCENARIO_COPY` entry, and prose about the
Svelte head-to-head is conditional on its data, since the harness publishes that
scenario aborted when rsvelte-fmt's preflight crashes. Field-level detail lives
in the schema TSDoc in `formatter_benchmark_data.ts`.

### Modules

- `benchmark_data.ts` — per-runtime report types, plus the format/parse, stability, and corpus derivations; imports none of the others
- `BenchmarksCorpus.svelte` — the per-source corpus table both pages' corpus sections render (`Corpus` on the benchmarks page, `Test corpus` on the conformance page), from `benchmark_data.ts`'s `derive_corpus_source_table`; a source no repo names needs a hand label (`CORPUS_SOURCE_LABELS`), and the conformance page hand-labels every source (`CONFORMANCE_SOURCE_LABELS`, which its matrix also reads); the shape test holds both
- `benchmark_display.ts` — value formatters, row labels, per-category colors; imports only `benchmark_data.ts`'s types
- `benchmark_tools.ts` + `BenchmarksTools.svelte` — the language-support matrix: each tool's parse and format support per language, stated by hand (`TOOL_SUPPORT`, verified against the tools' docs and installed packages), with the cells the page times derived from the in-process and CLI reports; the shape test holds the two together
- `benchmark_sizes.ts` (the binary sizes split by target — browser: wasm and JS; native — then grouped by capability), `benchmark_cross_runtime.ts` (with `RUNTIME_SCOPED_ROWS`, a hand mirror of tsv's harness map of the rows timed under only some runtimes, which the combined report doesn't carry; the table leaves out a row the Node base never times, and the shape test holds the mirror to the report) — one domain each, built on `benchmark_data.ts` (the cross-runtime one on `benchmark_display.ts` too); the conformance page's `conformance_data.ts` does the same from its own directory — a matrix per language (corpus sources × engines, led by the aggregate over the sources no engine selected, which orders the columns), with hand-stated maps the report has no field for: the engine names, the row notes, the source labels, `CONFORMANCE_ENGINE_VERSIONS` (the version keys each engine column lists, so the page's meta panel skips the report's formatters), and `CONFORMANCE_SELECTORS`, the engine that selected a source and so reads 100% on it by construction; the shape test holds each to the report
- `benchmark_baseline.ts` + `BenchmarksBaselineGroup.svelte` — hover-to-rebaseline: hovering a row re-anchors that group's ratios, restoring the default anchor on leave; pointer-only by design, and a disabled row never anchors. `BenchmarksCli.svelte`'s tables behave the same way
- `formatter_benchmark_data.ts` — the harness report's fuz_schema schemas and `parse_formatter_benchmarks`
- `benchmarks_cli.ts` — shapes the CLI report for `BenchmarksCli.svelte` and owns the per-scenario prose and the `cli_*` claim helpers
- `benchmarks_prose.ts` — `IN_PROCESS_PAIRS`, the in-process pairings the copy names; the page reads it by key and the prose test iterates it, so a pairing added to the copy is gated by construction. A pair over an unstable row passes only while its lead clears both rows' instability, and a printed one must be in `INSTABILITY_NOTED`, whose copy carries an `(N% instability)` slot. A near-tie the copy calls close quotes no ratio and has no pair: the prose test bounds its gap across the runtimes instead (`cross_runtime_max_gap`)
- `benchmarks.ts`, `benchmarks_cross_runtime.ts`, `benchmarks_formatters.ts` (and the conformance page's `conformance.ts`) — re-export the JSON with types
- `BenchmarksCliSection.svelte` — the CLI section's prose and its claims; `BenchmarksSizesSection.svelte` — the binary-size section and its notes; the other `Benchmarks*.svelte` are visualizations
- `benchmarks.css` — classes the components share, imported by the benchmarks and conformance `+page.svelte`s rather than the root stylesheet so they ship with those routes only

The page quotes no hand-written ratios or counts from the reports: its prose computes them from
the same reports the charts render, through tested helpers in the TS modules, so
the components' scripts hold no untested reductions.

## Architecture

- Static SvelteKit app (`adapter-static`), deploys to GitHub Pages
- Uses fuz_ui tome system for docs navigation
- `docs/tomes.ts` defines the doc sections: introduction, playground, benchmarks, conformance
- Benchmark data, modules, and the refresh workflow: see [Benchmarks](#benchmarks)
- SvelteKit config lives in `vite.config.ts` as the `sveltekit({...})` plugin options (no `svelte.config.js`)
- Tests import route modules through the `#routes/*` subpath import (`package.json` `imports`); there's no `src/lib`, so no `#lib/*`. Routes import each other relatively, except the docs layout's `#routes/library.ts`
- The `/docs` index renders every tome's component through `DocsContent`, so the playground, benchmarks, and conformance tomes check `at_root` (`page.url.pathname === DOCS_PATH`) and render only a one-line link there, keeping the wasm, the charts, and their section ids off the index
- `library.ts` builds component metadata at runtime from the `virtual:svelte-docinfo` module (provided by the `svelte-docinfo` Vite plugin); the docs index passes it to `DocsContent`
- The playground (`/docs/playground`) loads `@fuzdev/tsv-wasm` and its `/parse` subpath (the parser, over the root's wasm instance, so the root's `init` and `reinstantiate` serve both) via browser-only dynamic `import()`s inside `Playground.svelte`, so the wasm code-splits into its own chunk fetched only on that route, keeping `/docs` and the prerendered pages wasm-free. `@fuzdev/tsv-wasm` is in `vite.config.ts` `optimizeDeps.exclude` (like `@fuzdev/blake3-wasm`), which Vite matches by package name, so the subpath is excluded too
- The playground's formatted pane recomputes on every keystroke (formatting is ~1 ms even on a 9 KB component) while the AST pane trails a ~150 ms idle: the AST is parsed, serialized, and syntax-highlighted — many times the source's size, more again with `locations` on — and rebuilding that DOM per keystroke is what a large paste feels. The top-level error is the live pane's; the AST pane renders its own, since its debounced source can still be the broken text the editor has moved past. A parse error comes back in tsv's `{ok: false}` result and shows as its `message` and `frame`; only an engine failure throws, and a wasm trap (input nested too deeply) gets a fresh instance via `reinstantiate()`
- The playground's editor is fuz_code's `CodeTextarea` (live syntax highlighting via the experimental CSS Custom Highlight API). It needs `@fuzdev/fuz_code/theme_highlight.css`, imported inside `Playground.svelte` rather than the root layout so it stays on this route only; `supports_css_highlight_api()` drives a graceful-degradation note where the API is unavailable (the editor still works, unstyled)

## Deployment

Deploys to `https://tsv.fuz.dev/` via `gro deploy` (builds and pushes to deploy branch).

## Project standards

- TypeScript strict mode
- Svelte 5 with runes API
- tsv with tabs, 100 char width
- Node >= 24.14
- Not published to npm

## Related projects

- [`tsv`](../tsv/CLAUDE.md) - the tsv parser/formatter (source of truth)
- [`fuz_css`](../fuz_css/CLAUDE.md) - CSS framework
- [`fuz_ui`](../fuz_ui/CLAUDE.md) - UI components and docs system
- [`fuz_util`](../fuz_util/CLAUDE.md) - utility functions
