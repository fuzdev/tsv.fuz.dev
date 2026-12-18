<script lang="ts">
	import TomeContent from '@fuzdev/fuz_ui/TomeContent.svelte';
	import Code from '@fuzdev/fuz_code/Code.svelte';
	import TomeLink from '@fuzdev/fuz_ui/TomeLink.svelte';
	import TomeSection from '@fuzdev/fuz_ui/TomeSection.svelte';
	import TomeSectionHeader from '@fuzdev/fuz_ui/TomeSectionHeader.svelte';
	import { tome_get_by_slug } from '@fuzdev/fuz_ui/tome.ts';
	import Svg from '@fuzdev/fuz_ui/Svg.svelte';
	import { logo_tsv } from '@fuzdev/fuz_ui/logos.ts';

	import {
		error_example,
		format_example,
		imports_example,
		locations_example,
		parse_example,
		strip_example,
		usage_example
	} from './introduction_examples.ts';

	const LIBRARY_ITEM_NAME = 'introduction';

	const tome = tome_get_by_slug(LIBRARY_ITEM_NAME);
</script>

<TomeContent {tome}>
	<section>
		<Svg data={logo_tsv} size="var(--icon_size_xl2)" class="float:right ml_lg mb_lg" />
		<p>
			tsv is a Rust toolchain for TypeScript/JS, CSS, and Svelte (and planned HTML/JSON). Today it
			ships a formatter that closely follows <a href="https://prettier.io/">Prettier</a> +
			<a href="https://github.com/sveltejs/prettier-plugin-svelte">prettier-plugin-svelte</a> and a
			parser that can output an AST compatible with <a href="https://svelte.dev/">Svelte</a>'s
			parser + <a href="https://github.com/acornjs/acorn">acorn</a> +
			<a href="https://github.com/sveltejs/acorn-typescript">acorn-typescript</a>. Alongside them
			are a position-preserving type stripper and an import lister.
		</p>
		<p>
			tsv aims to simplify its covered domains and stay lean, and so it makes opinionated choices.
			The formatter has a single non-configurable style, using Svelte's Prettier config. Among other
			benefits, this means tsv doesn't depend on a JS runtime, which it would need in order to
			resolve configs the way Prettier does, avoiding complexity and performance costs.
		</p>
		<p>
			Compared to Oxc, Biome, and swc, tsv is a set of focused tools, not an extensible language
			platform, so it targets Web standards + TS + Svelte and there's no support for JSX/SCSS/etc.
			tsv's extensibility story is currently limited to using its Rust crates as libraries (or
			forking); bridging to JS or wasm plugins is an open question (leaning against).
		</p>
		<p>
			Compared to <a href="https://github.com/baseballyama/rsvelte">rsvelte</a>, tsv has its own
			TS/JS/CSS parsers instead of using Oxc. rsvelte also ships a Svelte compiler and
			linter/typechecker integration; tsv has experimental work in that direction that may never
			ship.
		</p>
		<p>tsv prioritizes, in order:</p>
		<ol>
			<li>
				correctness (spec conformance for JS/CSS, planned for HTML/JSON; fidelity to Svelte and
				TypeScript)
			</li>
			<li>speed</li>
			<li>binary size and memory usage</li>
			<li>extensibility, modularity, reusability</li>
		</ol>
		<p>
			Staying simple is an overarching goal. Feedback is welcome to help navigate these tradeoffs.
		</p>
		<p>
			See the <TomeLink slug="benchmarks" /> for measurements. Compared to Oxfmt and Biome, tsv
			formats faster with smaller artifacts and less memory, but lacks their features,
			extensibility, and broad language support. Parsing into JS, tsv's native addon is close to
			Oxc's raw transfer and Yuku, whose WASM build is ahead of tsv's under Node and Bun. One reason
			for tsv to exist is to help find the performance left on the table in the Web's
			implementations.
		</p>
		<p>
			tsv's formatters are near production-ready, with a long tail of rare bugs, and APIs may still
			change. The parsers have good <TomeLink slug="conformance" /> on valid code, but negative
			cases (rejecting invalid code) are unfinished. Reports and opinions are appreciated. See the
			<a href="https://github.com/fuzdev/tsv/issues">issues</a> and
			<a href="https://github.com/fuzdev/tsv/discussions">discussions</a>.
		</p>
		<p>
			AI disclosure: this codebase is LLM-generated using Claude Code. It's a high-effort project
			that prioritizes quality.
		</p>
		<p>
			These docs are a work in progress. There are more design details in the
			<a href="https://github.com/fuzdev/tsv#design">readme</a>.
		</p>
		<TomeSection>
			<TomeSectionHeader text="Install" />
			<p>
				For format-on-save in VS Code and vsix-compatible editors, install the
				<a href="https://github.com/fuzdev/vscode-extension-tsv-format">
					<code>fuzdev.tsv-format</code> extension
				</a>. It runs tsv's wasm build, so it works in both desktop VS Code and the browser host:
			</p>
			<ul>
				<li>
					<a href="https://marketplace.visualstudio.com/items?itemName=fuzdev.tsv-format">
						VS Code Marketplace
					</a>
				</li>
				<li>
					<a href="https://open-vsx.org/extension/fuzdev/tsv-format">Open VSX</a>
				</li>
			</ul>
			<p>
				tsv is published to npm as
				<a href="https://www.npmjs.com/package/@fuzdev/tsv"><code>@fuzdev/tsv</code></a> with native
				binaries:
			</p>
			<Code
				lang="sh"
				content={'npm i -D @fuzdev/tsv\nnpx tsv format src\nnpx tsv format --check src\nnpx tsv parse src/foo.svelte\nnpx tsv strip src/foo.ts'}
			/>
			<p>
				<code>tsv format</code> writes changed files in place; <code>--check</code> writes nothing
				and only reports, and <code>--list</code> prints the files in scope without formatting them.
				Inside a git repo, discovery honors <code>.gitignore</code>, <code>.formatignore</code>, and
				<code>.prettierignore</code>; outside one, only <code>.formatignore</code>. Files format in
				parallel (<code>--jobs N</code> sets the count). <code>--content</code> or
				<code>--stdin</code> with <code>--parser svelte|typescript|css</code> formats or parses a
				string to stdout, never beside a path or each other.
				<code>--source-type script|module</code> names the TypeScript parse goal (for a string, and
				for <code>parse</code> paths); without it, <code>format</code> and <code>strip</code> parse
				as a module and retry as a script.
			</p>
			<p>
				Exit codes: <code>format</code> exits 0 when clean, 1 when <code>--check</code> finds a
				change, and 2 on errors; <code>parse</code> exits 0 when parsed, 1 when the input doesn't
				parse, and 2 on a usage or read error. See
				<a href="https://github.com/fuzdev/tsv/blob/main/docs/cli.md">docs/cli.md</a> for the full
				CLI.
			</p>
			<p>
				The npm packages need Node.js 22+ or Bun. The native package covers Linux (x64 gnu and musl,
				arm64 gnu), macOS (arm64 and x64), and Windows x64 - for other platforms use the wasm build
				below.
			</p>
			<p>
				The same CLI binaries are also attached to each
				<a href="https://github.com/fuzdev/tsv/releases">GitHub Release</a> with a
				<code>SHA512SUMS</code> and a build provenance attestation, for use without npm.
			</p>
			<p>
				The CLI is also on crates.io as
				<a href="https://crates.io/crates/tsv_cli"><code>tsv_cli</code></a>:
				<code>cargo binstall tsv_cli</code> fetches the same prebuilt binary (on the prebuilt
				platforms; musl builds from source), and <code>cargo install --locked tsv_cli</code> builds
				it from source (without the release profile or profile-guided optimization, so it runs
				slower). The libraries are crates too, one per language:
				<a href="https://docs.rs/tsv_ts"><code>tsv_ts</code></a>,
				<a href="https://docs.rs/tsv_css"><code>tsv_css</code></a>, and
				<a href="https://docs.rs/tsv_svelte"><code>tsv_svelte</code></a>. Also published:
				<a href="https://docs.rs/tsv_ignore"><code>tsv_ignore</code></a>, the gitignore-faithful
				matcher behind discovery, and <a href="https://docs.rs/tsv_html"><code>tsv_html</code></a>,
				the WHATWG named character references; <code>tsv_lang</code> and <code>tsv_discover</code>
				are support crates. See the readme's
				<a href="https://github.com/fuzdev/tsv#rust">Rust section</a> for examples and how the npm
				API maps to the crates.
			</p>
			<p>
				tsv also ships as wasm, which runs everywhere including browsers, and provides the same
				<code>tsv</code> command:
			</p>
			<Code lang="sh" content={'npm i -D @fuzdev/tsv-wasm\nnpx tsv format src'} />
			<p>
				Both packages claim the <code>tsv</code> bin name, so install one or the other, not both.
			</p>
			<p>For smaller builds, the formatter and parser also ship solo:</p>
			<Code
				lang="sh"
				content={'npm i -D @fuzdev/tsv-format-wasm\nnpm i -D @fuzdev/tsv-parse-wasm'}
			/>
			<p>
				Optimally-sized builds for parsing and formatting individual languages may be added on
				request; open an issue.
			</p>
			<p>
				See the <TomeLink slug="benchmarks" /> for size and performance details.
			</p>
		</TomeSection>
		<TomeSection>
			<TomeSectionHeader text="Usage" />
			<p>
				All four packages share one API — the same function names, options, and errors, each solo
				package carrying its part — so <code>@fuzdev/tsv</code> and <code>@fuzdev/tsv-wasm</code>
				are drop-in swaps for each other. Both export the formatter, the type stripper, and the
				import lister from the package root, and the parser — its functions and AST types — from the
				<code>/parse</code> subpath, so a process that only formats never loads it:
			</p>
			<Code lang="ts" content={usage_example} />
			<p>The formatter alone:</p>
			<Code lang="ts" content={format_example} />
			<p>
				The parser alone, from the parse-only package's root (it also answers to
				<code>/parse</code>, so the import swaps packages by name alone):
			</p>
			<Code lang="ts" content={parse_example} />
			<p>
				<code>format_typescript</code>, <code>format_css</code>, <code>parse_typescript</code>, and
				<code>parse_css</code> work the same way. Every export returns a result object rather than
				throwing for what it finds in the source:
				<Code lang="ts" content={'{ok: true, code}'} inline /> from the formatters and
				<Code lang="ts" content={'{ok: true, ast}'} inline /> from the parsers, whose ASTs are plain
				objects in acorn's and Svelte's shapes, with bundled TS types. Their output is checked
				against acorn-typescript's and Svelte's at corpus scale, and Svelte's own compiler, run with
				tsv as its parser, compiles a real-code corpus to
				<a
					href="https://github.com/fuzdev/tsv/blob/main/docs/compile_tooling.md#parse-swap-check-compilevia-tsv"
				>
					the same code
				</a> as with Svelte's parser.
			</p>
			<p>
				The parsers also take an acorn-style options object:
				<Code lang="ts" content={'{locations: true}'} inline /> for per-node line and column
				(below), and for TypeScript
				<Code lang="ts" content={"{sourceType: 'script' | 'module'}"} inline /> (default
				<Code lang="ts" content="'module'" inline />). <code>format_typescript</code> takes
				<code>sourceType</code> too, as do <code>strip_typescript</code> and
				<code>parse_imports_typescript</code>; without it, they retry as a script when the module
				parse fails, so a legacy sloppy script needs no options.
			</p>
			<p>
				The second argument must be an options object, so write
				<Code lang="ts" content="sources.map((s) => format_typescript(s))" inline />, not
				<Code lang="ts" content="sources.map(format_typescript)" inline />, which passes the array
				index and throws.
			</p>
			<p>
				A source that doesn't parse returns <Code lang="ts" content={'{ok: false, error}'} inline />
				from the parsers, formatters, and type stripper alike. The <code>error</code> is a plain
				object shaped like an AST node: <code>kind</code>, a one-line <code>message</code>, a
				<code>frame</code> with the excerpt and caret, its <code>start</code>/<code>end</code>
				UTF-16 offsets, and their <code>loc</code>:
			</p>
			<Code lang="ts" content={error_example} />
			<p>
				Its type is <code>TsvParseError</code>, and every error type extends <code>TsvError</code>.
				Two other kinds share its shape. <Code lang="ts" content="kind: 'refused'" inline /> is a
				source that parses but can't be handled safely: the type stripper's
				<code>StripRefusedError</code> (below), and <code>FormatRefusedError</code>, which
				<code>format_svelte</code> returns for a rare source it can't format without changing its
				meaning. <Code lang="ts" content="kind: 'too_deep'" inline /> (<code>TooDeepError</code>) is
				a source nested past tsv's depth limits.
			</p>
			<p>
				A bad argument — a source that isn't a string, an unknown option — still throws a
				<code>TypeError</code>, and an engine failure with no position in the source, like an input
				over the size cap or a wasm trap, still throws as itself. A wasm trap, a stack overflow on a
				stack smaller than tsv's depth limits assume, also breaks the instance, so every later call
				throws too; <Code lang="ts" content="reinstantiate()" inline /> swaps in a fresh one from
				the already-compiled module.
			</p>
			<p>
				The packages are ESM; a CommonJS host loads them with
				<Code lang="ts" content="await import('@fuzdev/tsv')" inline />. The native package needs no
				initialization; the wasm packages work zero-config in Node.js and Bun (sync auto-init); in
				browsers and bundlers, call <Code lang="ts" content="await init()" inline /> once first. To
				run a wasm package across Node worker threads without recompiling, hand its exported
				<code>wasm_module</code> (a Node entry export) to each worker, which imports the
				<code>/worker</code> subpath and calls
				<Code lang="ts" content={'init_sync({module: wasm_module})'} inline />; the
				<a href="https://www.npmjs.com/package/@fuzdev/tsv-format-wasm">
					<code>@fuzdev/tsv-format-wasm</code> readme
				</a> shows the pattern.
			</p>
			<p>
				<code>IgnoreStack</code>, exported by <code>@fuzdev/tsv</code> and the format-capable wasm
				packages, is the matcher and discovery policy behind <code>tsv format</code>, for tooling
				that needs to reproduce exactly which files it touches.
			</p>
		</TomeSection>
		<TomeSection>
			<TomeSectionHeader text="Type stripping" />
			<p>
				<code>strip_typescript</code>, in <code>@fuzdev/tsv</code> and
				<code>@fuzdev/tsv-wasm</code>, blanks every type to whitespace, so the JS keeps the
				TypeScript's lines and columns and needs no source map. TypeScript that blanking can't
				erase, like an <code>enum</code> or a parameter property, is refused rather than
				transformed, returned as an error with <Code lang="ts" content="kind: 'refused'" inline />
				and the refused <code>construct</code>:
			</p>
			<Code lang="ts" content={strip_example} />
			<p>
				<code>tsv strip</code> does the same for one TypeScript file (<code>.ts</code>,
				<code>.mts</code>, or <code>.cts</code>), <code>--content</code>, or <code>--stdin</code>,
				printing the JS to stdout; it exits 1 on a refusal and 2 on a parse error, and
				<code>--check</code> prints nothing and keeps those exit codes. See
				<a href="https://github.com/fuzdev/tsv/blob/main/docs/strip.md">docs/strip.md</a> for the
				details.
			</p>
		</TomeSection>
		<TomeSection>
			<TomeSectionHeader text="Import records" />
			<p>
				<code>parse_imports_typescript</code> and <code>parse_imports_svelte</code>, in
				<code>@fuzdev/tsv</code> and <code>@fuzdev/tsv-wasm</code>, list the modules a source
				requests without handing over an AST: every static <code>import</code>, re-export, dynamic
				<code>import()</code>, and <code>import x = require()</code>, in source order. Each is a
				full parse, not a scan, so strings, regexes, and comments that look like imports aren't
				mistaken for them:
			</p>
			<Code lang="ts" content={imports_example} />
			<p>
				Each record carries its <code>kind</code>, its <code>start</code>/<code>end</code>, the
				decoded <code>specifier</code> with its own span (<code>null</code> for a computed
				<code>import(x)</code>), <code>typeOnly</code>, <code>phase</code> for source-phase and
				deferred imports, and the span of its <code>attributes</code>, all in UTF-16 offsets.
				<code>hasModuleSyntax</code> says whether the source uses syntax only a module parses. A
				source that doesn't parse returns <Code lang="ts" content={'{ok: false, error}'} inline />
				as the parsers do. See
				<a href="https://github.com/fuzdev/tsv/blob/main/docs/imports.md">docs/imports.md</a> for
				the details.
			</p>
		</TomeSection>
		<TomeSection>
			<TomeSectionHeader text="Line and column" />
			<p>
				The parsers return a span-only AST: every node carries its
				<code>start</code>/<code>end</code> offsets and no per-node <code>loc</code>, as with
				acorn's defaults and oxc-parser's. A span-only tree is smaller and faster to hand to JS, and
				line and column can be derived from the offsets and the source at any time, without
				re-parsing.
			</p>
			<Code lang="ts" content={locations_example} />
			<p>Details:</p>
			<ul>
				<li>
					<Code lang="ts" content={'{locations: true}'} inline /> adds <code>loc</code> to every
					object that has <code>start</code>/<code>end</code>, and <code>name_loc</code> to the
					Svelte elements, attributes, and directives that carry one. It's computed in JS from the
					offsets as the tree is decoded, so it costs nothing when off.
				</li>
				<li>
					<code>loc</code> has one definition: the line and UTF-16 column of the node's own
					<code>start</code> and <code>end</code>, breaking lines on ECMAScript's line terminators
					in TypeScript and on <code>\n</code> alone in Svelte and CSS. For TypeScript that is
					exactly acorn's <Code lang="ts" content="locations: true" inline />; for Svelte and CSS
					it's a superset of the canonical parsers' <code>loc</code> that follows the offsets where
					Svelte's own <code>loc</code> departs from them.
				</li>
				<li>
					<Code lang="ts" content="reconstruct_locations(source, ast)" inline /> runs the same walk
					over a tree you already hold, mutating it in place; it appends <code>loc</code> and
					<code>name_loc</code> as each node's last keys, where
					<Code lang="ts" content={'{locations: true}'} inline /> places them right after
					<code>end</code> and <code>name</code>.
				</li>
				<li>
					For sparse lookups,
					<Code lang="ts" content={'create_locator(source, {language})'} inline /> builds the line
					table once, so <code>position_at(offset)</code> and <code>loc_of(node)</code> cost only
					the positions you ask for.
				</li>
				<li>
					The helpers also ship alone, loading no engine, as the <code>./locations</code> subpath of
					every package that parses.
				</li>
				<li>
					On the command line, <Code lang="sh" content="tsv parse --locations" inline /> prints the
					same tree.
				</li>
			</ul>
		</TomeSection>
		<TomeSection>
			<TomeSectionHeader text="Source code" />
			<ul>
				<li>
					<a href="https://github.com/fuzdev/tsv">github.com/fuzdev/tsv</a> — the formatter, parser,
					type stripper, wasm bindings, CLI, etc.
				</li>
				<li>
					<a href="https://github.com/fuzdev/tsv.fuz.dev">github.com/fuzdev/tsv.fuz.dev</a> — this
					website
				</li>
			</ul>
		</TomeSection>
	</section>
</TomeContent>
