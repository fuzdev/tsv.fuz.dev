<script lang="ts">
	// the table classes the benchmarks components share
	import '../benchmarks/benchmarks.css';

	import { page } from '$app/state';
	import TomeContent from '@fuzdev/fuz_ui/TomeContent.svelte';
	import TomeLink from '@fuzdev/fuz_ui/TomeLink.svelte';
	import TomeSection from '@fuzdev/fuz_ui/TomeSection.svelte';
	import TomeSectionHeader from '@fuzdev/fuz_ui/TomeSectionHeader.svelte';
	import { DOCS_PATH, docs_slugify } from '@fuzdev/fuz_ui/docs_helpers.svelte.ts';
	import { tome_get_by_slug } from '@fuzdev/fuz_ui/tome.ts';

	import { conformance_json } from './conformance.ts';
	import {
		CONFORMANCE_SOURCE_LABELS,
		CONFORMANCE_VERSION_KEYS,
		derive_conformance_matrices,
		derive_rejection_matrix,
		REJECTION_SET_TEST262,
		rejection_cell
	} from './conformance_data.ts';
	import { derive_corpus_source_table } from '../benchmarks/benchmark_data.ts';
	import { format_count, format_coverage_percent } from '../benchmarks/benchmark_display.ts';
	import BenchmarksCorpus from '../benchmarks/BenchmarksCorpus.svelte';
	import BenchmarksMeta from '../benchmarks/BenchmarksMeta.svelte';
	import ConformanceTable from './ConformanceTable.svelte';
	import RejectionTable from './RejectionTable.svelte';

	const LIBRARY_ITEM_NAME = 'conformance';

	const tome = tome_get_by_slug(LIBRARY_ITEM_NAME);

	// the `/docs` index renders every tome, so there this one is a link, as the playground's is
	const at_root = $derived(page.url.pathname === DOCS_PATH);

	// slugified the same way `TomeSectionHeader` builds its id, so a rename can't
	// orphan the links to it
	const CORPUS_SECTION_TITLE = 'Test corpus';
	const REJECTION_SECTION_TITLE = 'Rejection';

	const conformance_matrices = derive_conformance_matrices(conformance_json);
	const rejection_matrices = conformance_matrices.flatMap(
		(matrix) => derive_rejection_matrix(conformance_json, matrix) ?? []
	);
	// tsv's share of test262's parse-error tests, quoted in the coverage notes (the shape
	// test holds every reject set to the report, so the clause is never empty in practice)
	const tsv_test262_rejection = rejection_matrices
		.map((matrix) => rejection_cell(matrix, REJECTION_SET_TEST262, 'tsv'))
		.find((cell) => cell !== undefined);
	// one string, so no line break can put a space before its comma
	const tsv_test262_clause = tsv_test262_rejection
		? `, and rejects ${format_coverage_percent(tsv_test262_rejection.rejected_fraction)} of test262's parse-error tests`
		: '';
	const corpus_source_table = derive_corpus_source_table(
		conformance_json,
		CONFORMANCE_SOURCE_LABELS
	);
</script>

<TomeContent {tome}>
	{#if at_root}
		<section>
			<p>
				The <TomeLink slug="conformance" /> page compares which files each parser accepts and
				rejects on edge-case test suites.
			</p>
		</section>
	{:else}
		<section>
			<p>
				Where the <TomeLink slug="benchmarks" /> measure performance on real-world code, this page
				compares one aspect of parser correctness — which files each parser accepts, and which it
				rejects — on <a href="#{docs_slugify(CORPUS_SECTION_TITLE)}">edge-case test suites</a>.
			</p>
		</section>

		<TomeSection>
			<TomeSectionHeader text="Coverage" />
			<ConformanceTable matrices={conformance_matrices} />
			<aside class="mb_xl5">
				<p>Notes:</p>
				<ul>
					<li>
						A parser accepts a file when it reports no error: it doesn't throw or return one or, for
						the error-recovering parsers (oxc-parser, <code>tsc</code>, yuku), returns no error
						diagnostic. The dimmed <code>−n</code> beside a percentage is the number of files
						rejected. A dimmed <code>100%</code> marks a parser used to select the source's files,
						so it's by construction, not a result: svelte/compiler on the Svelte set and
						<code>tsc</code> on the TypeScript compiler's cases. The leading row leaves such a
						source out.
					</li>
					<li>
						<code>+semantic</code> is the same parser with its opt-in semantic pass on (Oxc's
						<code>showSemanticErrors</code>, yuku's <code>semanticErrors</code>), which catches
						early errors the parser leaves. It accepts fewer files here, mostly because the
						TypeScript sources aren't filtered by type-checking, so many of the files it refuses
						hold real errors, like a duplicate identifier.
					</li>
					<li>
						JS files are parsed as JS by the parsers with a JS mode (Oxc, yuku, swc) and as
						TypeScript by the rest. acorn-typescript runs at ES2025, the version Svelte sets, so it
						rejects newer syntax like <code>using</code>.
					</li>
					<li>
						Accepting a file says nothing about producing the <em>right</em> AST. tsv's output is
						checked separately against the parsers it's a drop-in for (Svelte's parser, its
						<code>parseCss</code>, and acorn-typescript) at corpus scale in
						<a href="https://github.com/fuzdev/tsv/blob/main/docs/gate_counts.md">
							its repo's conformance gates
						</a>, and what it rejects among the TypeScript compiler's cases is catalogued in
						<a href="https://github.com/fuzdev/tsv/blob/main/docs/conformance_tsc.md">
							its tsc notes
						</a>.
					</li>
					<li>
						Coverage also rewards accepting too much, which the
						<a href="#{docs_slugify(REJECTION_SECTION_TITLE)}">rejection tables</a> below measure.
						tsv is permissive: it doesn't yet check many early errors{tsv_test262_clause} (tracked
						in
						<a href="https://github.com/fuzdev/tsv/blob/main/docs/conformance_test262.md">
							its test262 notes
						</a>).
					</li>
					<li>
						No CSS parser here is a validity oracle, so the CSS sources keep invalid and
						out-of-scope inputs (wpt's deliberately invalid CSS, the preprocessor syntax in
						Prettier's <code>.css</code> fixtures): read a row's parsers against each other, not
						against 100%. tsv sits above Svelte's <code>parseCss</code>, which it's a drop-in for,
						on balance: it parses spec-valid CSS that <code>parseCss</code> rejects, and rejects a
						few malformed files <code>parseCss</code> lets through. CSS Syntax never rejects a
						stylesheet, so a spec-compliant parser would recover from those; tsv doesn't yet.
						PostCSS leads by not parsing selectors, at-rule preludes, or values, which admits
						preprocessor syntax, much of wpt's invalid CSS, and some valid modern CSS that tsv and
						<code>parseCss</code> both reject.
					</li>
					<li>
						The <code>tsc</code> column is TypeScript 6, the last release of the JavaScript
						compiler, run in-process. TypeScript 7, the Go port, is meant to parse the same but
						offers its JS API only as unstable so far; the column moves to it once that API is
						stable.
					</li>
				</ul>
			</aside>
			<BenchmarksMeta baseline={conformance_json} version_keys={CONFORMANCE_VERSION_KEYS} />
		</TomeSection>

		<TomeSection>
			<TomeSectionHeader text={REJECTION_SECTION_TITLE} />
			<p>
				These tables count the other side: how many files each parser rejects among inputs that
				test262 or <code>tsc</code>'s parser marks as errors.
			</p>
			<RejectionTable matrices={rejection_matrices} />
			<aside class="mb_xl5">
				<p>Notes:</p>
				<ul>
					<li>
						The dimmed <code>+n</code> beside a percentage is the number of files accepted that
						should have been rejected. A dimmed <code>100%</code> marks the parser that chose the
						set: the TypeScript compiler cases are the ones <code>tsc</code>'s own parser rejects.
					</li>
					<li>
						test262's parse-error tests mix grammar errors with early errors, the static rules (a
						duplicate parameter in strict code, <code>let</code> as a lexical name) that a parser
						may check after parsing, and test262 doesn't say which is which. tsv defers many early
						errors, so it rejects only part of this set by design. So does <code>tsc</code>, whose
						parser takes no goal and leaves early errors and the module-only rules to its binder and
						checker, so its column understates what the compiler reports. Oxc and yuku leave many
						early errors to their optional semantic passes, on in the <code>+semantic</code>
						columns; tsv has no such option yet. Each test parses at the goal it declares, behind
						<code>"use strict";</code> where it is an error only in strict code, and the set leaves
						out what the coverage set does (Annex B and the other tests outside tsv's scope).
					</li>
				</ul>
			</aside>
		</TomeSection>

		<TomeSection>
			<TomeSectionHeader text={CORPUS_SECTION_TITLE} />
			<p>
				{format_count(corpus_source_table.totals.files)} files from
				{corpus_source_table.rows.length} sources, all of them formatter, compiler, and conformance
				test suites. Each source links its upstream, at the commit the harness pinned where the
				report records one.
			</p>
			<ul>
				<li>
					The Svelte set is every <code>.svelte</code> and <code>.html</code> file, minus the
					harness's fixture exclusions and those svelte/compiler rejects. The <code>.html</code>
					files load as Svelte.
				</li>
				<li>
					test262 is its expected-valid tests outside <code>test/staging/</code>, minus the
					sloppy-mode tests under <code>test/annexB/</code>: Annex B is the web-browser layer,
					optional outside browsers, and tsv doesn't implement it. The other tests tsv's runner
					skips as out of scope go too, and the other parsers mostly accept them, so this source
					favors tsv: read a rival's number there as its rate on tsv's slice. Over half the set is
					runtime-library tests (<code>built-ins</code>, <code>intl402</code>) with ordinary syntax.
				</li>
				<li>
					The TypeScript compiler's cases are the single-file <code>.ts</code> ones tsc's parser
					accepts and whose recorded baselines carry no grammar error.
				</li>
				<li>
					The web-platform-tests CSS is the <code>&lt;style&gt;</code> blocks of the
					<code>.html</code> pages under its <code>css/</code> directory, deduplicated.
				</li>
				<li>
					From Prettier's suites the harness drops range- and cursor-marker files, front-matter and
					multiparser fixtures, Babel-only proposals, error cases its specs expect every
					spec-grammar parser to reject, and the spec files themselves.
				</li>
				<li>
					JSX is excluded: Prettier's JSX suite, every <code>.tsx</code> file, and the
					<code>.js</code> fixtures Prettier reads as JSX are dropped, since every parser here is
					run in plain TypeScript mode, where all of them reject JSX. tsv has no JSX mode by design,
					so these tables don't measure that gap.
				</li>
				<li>
					TS/JS files parse as modules, with two exceptions: test262's parse as script or module, as
					each test's flags declare, and Prettier's JS and TypeScript fixtures take the goal their
					extension names (<code>.cjs</code>, <code>.mjs</code>, …), otherwise retrying as scripts
					when the module parse fails. <code>tsc</code> decides for itself.
				</li>
			</ul>
			<BenchmarksCorpus table={corpus_source_table} />
		</TomeSection>
	{/if}
</TomeContent>
