# tsv.fuz.dev

> website for tsv, precise language tools for TypeScript/JS, CSS, and Svelte in Rust

tsv.fuz.dev is the public website for the tsv tool — landing page, benchmarks, parse conformance, docs, and an interactive playground. Built with SvelteKit + fuz stack, statically deployed to GitHub Pages. This repo has only the website: the formatter and parser are in [`tsv`](../tsv/CLAUDE.md).

```bash
gro check     # typecheck, test, gen --check, format check (run before committing)
```

It doesn't build or lint; CI does both.

Conventions and standing rules: the [fuz-stack skill](https://docs.fuz.dev/skills/fuz-stack).

- **Working on the benchmarks or conformance page, or refreshing their data**: read [Benchmarks](#benchmarks)
- **Working on the playground**: read the comments in `src/routes/docs/playground/Playground.svelte`, on what loads when, why the AST pane trails the editor, and how it recovers from an engine failure
- **Changing the install or usage docs**: edit `src/routes/docs/introduction/+page.svelte`; its code samples are in `introduction_examples.ts` beside it
- **Adding a docs page**: list its tome in `src/routes/docs/tomes.ts`, and read the `/docs` index rule in [Architecture](#architecture)

## Architecture

- The `/docs` index renders every tome's component through `DocsContent`, so the playground, benchmarks, and conformance tomes check `at_root` (`page.url.pathname === DOCS_PATH`) and render only a one-line link there, keeping the wasm, the charts, and their section ids off the index
- `@fuzdev/tsv-wasm` is loaded only on `/docs/playground` via a browser-only dynamic `import()`, so the wasm (over a megabyte gzipped) never weighs down `/docs` or the prerendered pages. It's in `vite.config.ts` `optimizeDeps.exclude`, which Vite matches by package name, so its `/parse` subpath is excluded too
- Tests import route modules through the `#routes/*` subpath import (`package.json` `imports`); there's no `src/lib`, so no `#lib/*`. Routes import each other relatively, except the docs layout's `#routes/library.ts`
- `@fuzdev/blake3-wasm`, `esm-env`, `@types/estree`, and `@types/node` are peers of `@fuzdev/fuz_util`, `svelte2tsx` is a peer of `svelte-docinfo`, `eslint-plugin-svelte` and `typescript-eslint` are peers of `@ryanatkn/eslint-config`, and `tslib` backs `tsconfig.json`'s `importHelpers`: nothing here imports them by name, but they aren't unused

## Benchmarks

Four JSON reports the pages read, three copied verbatim from `tsv` and one
generated from a verbatim copy of the sibling CLI harness's report. All but the
conformance report live in `src/routes/docs/benchmarks/`; it lives with its page
in `src/routes/docs/conformance/`, which shares the per-runtime report types and
the display helpers.

- `benchmarks.json`: tsv's `benches/js/results/report.node.json` (per-runtime Node report)
- `benchmarks_cross_runtime.json`: tsv's composed `report.json`
- `../conformance/conformance.json`: tsv's `report.conformance.node.json` (parse coverage)
- `formatter_results.json`: ../oxc-bench-formatter's `results.json` (CLI harness)
- `benchmarks_formatters.json`: `gro gen`, from `formatter_results.json`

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
copy them into those checkouts before running it, or copy them here by hand
instead. Gro's formatter leaves JSON untouched, so the copies stay byte-identical,
and the `*.shape.test.ts` files gate the tsv reports' shape. Those tests pin each
report's `version` exactly, so the types in `benchmark_data.ts` and
`benchmark_cross_runtime.ts` describe the current report only — re-pin and update
the types together on a bump.

`benchmarks_formatters.gen.json.ts` reads only the in-project copy,
so gen needs no read grant outside the project.

The page states the machine and tool versions once, in the Benchmarking details
section, from tsv's report. `benchmarks_cli.shape.test.ts` holds the harness's
own `machine` and `versions` to it (CPU, OS/arch, Node, and every tool both
time), and its Bun to the cross-runtime report's. When the machine or any of those
versions changes, refresh both harnesses' reports on the same setup: refreshing one
alone then fails there.

### Prose

The benchmarks page quotes no hand-written ratios or counts from the reports: its
prose computes them from the same reports the charts render, through tested helpers
in the TS modules. Put a new reduction there too, not in a component's script.

`benchmark_data.prose.test.ts` gates the ratio, direction, and count claims the
benchmarks page's prose quotes, and `conformance_data.prose.test.ts` the
data-dependent claims the conformance page's prose makes. Change a claim and its
test together. The introduction (`src/routes/docs/introduction/+page.svelte`) states
its comparisons with other tools by hand and no test reads it, so check it when a
refresh or an edit changes one.

- `benchmarks_prose.ts` — `IN_PROCESS_PAIRS`, the in-process pairings the copy names; the page reads it by key and the prose test iterates it, so a pairing added to the copy is gated by construction. A near-tie the copy calls close quotes no ratio and has no pair: the prose test bounds its gap across the runtimes instead (`cross_runtime_max_gap`)
- `benchmarks_cli.ts` — owns the CLI tables' per-scenario prose and the `cli_*` claim helpers; the rest of the CLI section's prose is in `BenchmarksCliSection.svelte`
- `BenchmarksSizesSection.svelte` — the binary-size section and its notes; `benchmark_sizes.shape.test.ts` gates the tldr's size claim and some of the notes'

### The CLI comparison

The harness is a fork of Oxc's `bench-formatter` that adds tsv, benching it
against Prettier, Biome, Oxfmt, Bun's `bun fmt`, and (on Svelte) rsvelte-fmt,
all timed through their npm bins except `bun fmt`, which runs as the Bun executable
itself. The page reads that `bun-fmt` row against the bare binary, one reading per
scenario (`cli_bare_readings`), never against the dispatcher row.

tsv gets two rows wherever it faces another tool: `tsv-npm`
(displayed as `tsv via Node dispatcher`), the `@fuzdev/tsv` Node dispatcher —
the like-for-like row, never a competitor — and the bare `tsv` binary. The
page's headline CLI claims lead with the dispatcher ratios and have no fallback for
a report without that row; the prose test requires them to resolve.

A scenario renders only once it has a `SCENARIO_COPY` entry, and prose about the
Svelte head-to-head is conditional on its data, since the harness publishes that
scenario aborted when rsvelte-fmt's preflight crashes. Field-level detail lives
in the schema TSDoc in `formatter_benchmark_data.ts`.

### Modules

The modules' header comments say what each owns; `benchmarks.ts`,
`benchmarks_cross_runtime.ts`, `benchmarks_formatters.ts`, and `conformance.ts` only
re-export the JSON with types. What spans them:

- `benchmark_data.ts` imports none of the others, and `benchmark_display.ts` imports only `benchmark_data.ts`
- Some facts have no field in the reports and are stated by hand; the shape tests hold each map to the reports, except where noted:
  - `CORPUS_SOURCE_LABELS` (`benchmark_data.ts`): a label for each source with no repo to name it
  - `CONFORMANCE_ENGINE_NAMES`, `CONFORMANCE_SOURCE_LABELS`, `CONFORMANCE_ENGINE_VERSIONS`, and `CONFORMANCE_SELECTORS` (`conformance_data.ts`): the report row that stands in for each engine and its column's name, a label for every source, the version keys each engine column lists, and the engine that selected a source and so reads 100% on it by construction. `CONFORMANCE_ROW_NOTES` beside them is hand-stated too, but no test holds it to the report
  - `REJECTION_SET_LABELS` and `REJECTION_JUDGES` (`conformance_data.ts`): a label for every reject set, and the engine that chose a set and so refuses all of it by construction
  - `TOOL_SUPPORT` (`benchmark_tools.ts`): each tool's parse and format support per language, verified by hand against the tools' docs and installed packages, since the tests reach only what the page times
  - `RUNTIME_SCOPED_ROWS` (`benchmark_cross_runtime.ts`): a mirror of tsv's harness map of the rows timed under only some runtimes
- Hovering a row in a bar group or a CLI table re-anchors its ratios, and a click keeps the row as the anchor (`BaselinePointer`); pointer-only by design, and a disabled row never anchors

## What tsv.fuz.dev does NOT include (yet)

- Authentication or backend
- Standalone native-binary downloads (the introduction links tsv's GitHub Releases, which attach the CLI binaries, rather than hosting them)
