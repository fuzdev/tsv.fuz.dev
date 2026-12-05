<script lang="ts">
	import TomeSection from '@fuzdev/fuz_ui/TomeSection.svelte';
	import TomeSectionHeader from '@fuzdev/fuz_ui/TomeSectionHeader.svelte';

	import { benchmarks_json } from './benchmarks.ts';
	// the size-chart row names the notes refer to, from the module that builds the rows, so
	// prose and chart can't drift apart
	import {
		derive_size_targets,
		OXC_FULL_LABEL,
		OXFMT_NATIVE_LABEL,
		RSVELTE_LABEL
	} from './benchmark_sizes.ts';
	import BenchmarksSizes from './BenchmarksSizes.svelte';

	// the benchmarks page's binary-size section: each tool's artifact and the JS that loads
	// it, split by where it runs (browser or native) and grouped by capability
	const size_targets = derive_size_targets(benchmarks_json.binary_sizes);
</script>

<TomeSection>
	<TomeSectionHeader text="Binary size" />
	<p>
		What each tool loads, split by where it runs and grouped by what it does: its wasm or native
		artifact plus a minified bundle of the JS that loads it, with the split beside each entry. Bars
		and ratios are raw bytes; the <code>gz</code> beside each estimates the download.
		<code>tsv-wasm</code>, <code>tsv (napi)</code>, and <code>tsv (ffi)</code> are tsv's full
		builds: parser and formatter for Svelte, TypeScript/JS, and CSS in one artifact. The format-only
		and parse-only builds are subsets of them.
	</p>
	<TomeSection>
		<TomeSectionHeader text="In the browser: wasm and JS" />
		<BenchmarksSizes groups={size_targets.browser} />
		<aside>
			<p>Notes:</p>
			<ul>
				<li>
					The <code>(js bundle)</code> entries are the reference toolchain — Prettier with
					prettier-plugin-svelte, and the parsers tsv can replace (Svelte's, plus acorn with
					acorn-typescript) — and aren't files any package ships. Each entry is a minified bundle of
					only what its job imports for tsv's three languages: what you would deploy to a browser,
					not what Node loads. The full entry is barely larger than the formatter, which already
					contains the whole parse bundle: prettier-plugin-svelte needs Svelte's parser, which pulls
					in acorn and acorn-typescript. Minified JS compresses much better than tsv's wasm, so
					beside it these entries look smaller by <code>gz</code> than by raw bytes.
				</li>
				<li>
					<code>dprint (wasm)</code>, <code>Malva (wasm)</code>, and <code>markup_fmt (wasm)</code>
					expose no parser, so all three sit under Formatter beside tsv's format-only wasm build.
					That build does Svelte, TypeScript/JS, and CSS in one artifact; Malva formats CSS and its
					dialects only, dprint TypeScript/JS and JSX only, and markup_fmt the markup of Svelte and
					other template languages, which needs the other two loaded beside it for a component's
					script and style.
				</li>
				<li>
					Biome's build carries its whole toolchain: parsers, formatters, and linters across the
					languages it supports, plus assists like import sorting, GritQL search and plugins, and a
					module graph. yuku-parser parses TypeScript, JS, JSX, and TSX only, where tsv's parse-only
					build beside it carries Svelte and CSS parsers too. Oxfmt ships no wasm build, hence its
					grayed-out slot under Formatter.
				</li>
			</ul>
		</aside>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Native builds" />
		<BenchmarksSizes groups={size_targets.native} />
		<aside>
			<p>Notes:</p>
			<ul>
				<li>
					An entry's JS is everything its entry module can reach, including what loads only on
					demand. <code>{OXFMT_NATIVE_LABEL}</code>'s JS includes a whole bundled Prettier, which
					Oxfmt loads for the languages it hands to Prettier (its Svelte path among them), so most
					of it is idle when formatting TypeScript. <code>tsv (napi)</code> is the
					<a href="https://www.npmjs.com/package/@fuzdev/tsv"><code>@fuzdev/tsv</code></a> loader's
					JS plus the platform package's <code>.node</code>; that package also carries the
					<code>tsv</code> CLI binary, which the entry leaves out.
				</li>
				<li>
					The full <code>tsv (ffi)</code> and <code>tsv (napi)</code> entries are the profile-guided
					builds the native rows time, which PGO makes larger than plain builds would be; the
					<code>(ffi)</code> format and parse subsets are plain builds, sized only.
				</li>
				<li>
					The <code>(ffi)</code> entries are tsv's C-ABI build, which isn't published: natively, tsv
					ships only its full N-API addon, which is why <code>tsv (napi)</code> also stands under
					Formatter and Parser. Read them as what the engine costs in that configuration, not as
					something you can install.
				</li>
				<li>
					The <code>{OXC_FULL_LABEL}</code> entry under Full toolchain sums Oxc's separate parser
					and formatter addons, since together they're the closest equivalent to tsv's single
					parse+format build. That sum is a little unfair to Oxc: Oxfmt statically links its own
					copy of the Oxc parser, so the two builds count the parser twice. The <code>oxfmt</code>
					addon also formats more languages than tsv, sorts imports, and bundles a language server
					and the CLI itself.
				</li>
				<li>
					<code>{RSVELTE_LABEL}</code> is a standalone executable carrying a CLI and Oxc's JS/TS,
					CSS, and JSON formatters beside its Svelte engine, where the tsv entries are libraries and
					the JS that loads them.
				</li>
				<li>
					<code>swc (napi)</code> and <code>rsvelte compiler (napi)</code> back parse rows but ship
					far more than a parser: swc's is an entire compiler (transforms, minifier, bundler), and
					rsvelte's carries the Svelte compiler plus svelte2tsx, HMR diffing and a resolver. Read
					them as what those addons ship, not as parser size.
				</li>
			</ul>
		</aside>
	</TomeSection>
</TomeSection>
