<script lang="ts">
	import type { BaselineRow } from './benchmark_baseline.ts';
	import { format_bytes, format_gzip_size } from './benchmark_display.ts';
	import {
		type SizeCapabilityGroup,
		type SizeDisplayEntry,
		size_total_bytes,
		size_total_gzip_bytes
	} from './benchmark_sizes.ts';
	import BenchmarksBaselineGroup from './BenchmarksBaselineGroup.svelte';

	const {
		groups
	}: {
		/** One target's builds by capability (full toolchain / formatter / parser) — see `derive_size_targets`. */
		groups: Array<SizeCapabilityGroup>;
	} = $props();

	// the split of a row's total, where it has JS beside the binary
	const format_split = (s: SizeDisplayEntry): string | undefined => {
		if (s.js_bytes === undefined) return undefined;
		const binary = format_bytes(s.bytes);
		const js = format_bytes(s.js_bytes);
		return `${s.kind} ${binary.value} ${binary.unit} + JS ${js.value} ${js.unit}`;
	};

	// The value and bar are the whole set (binary + JS); the annotation is its gzipped
	// size and the split. An enabled row the report gave no gzip size reads 'n/a' when
	// its group's other entries carry one, so the gap is stated rather than blank; a
	// disabled placeholder (oxfmt's absent wasm build) reads 'no wasm build' as its value.
	const to_rows = (group: SizeCapabilityGroup): Array<BaselineRow> => {
		const group_has_gzip = group.entries.some((e) => size_total_gzip_bytes(e) != null);
		const annotate = (s: SizeDisplayEntry): string | undefined => {
			const gzip =
				format_gzip_size(size_total_gzip_bytes(s)) ?? (group_has_gzip ? 'n/a' : undefined);
			const parts = [gzip, format_split(s)].filter((p) => p !== undefined);
			return parts.length > 0 ? parts.join(' · ') : undefined;
		};
		return group.entries.map((s) => ({
			key: s.label,
			label: s.label,
			category: s.category,
			bar_fraction: s.bar_fraction,
			value: format_bytes(size_total_bytes(s)),
			raw: size_total_bytes(s),
			annotation: s.disabled ? undefined : annotate(s),
			disabled: s.disabled ?? false,
			placeholder: s.disabled ? 'no wasm build' : undefined
		}));
	};
</script>

{#each groups as group (group.capability)}
	<div class="mb_xl5">
		<!-- under the target's own section heading -->
		<h4>{group.heading}</h4>
		<BenchmarksBaselineGroup
			rows={to_rows(group)}
			label={group.heading}
			default_anchor={group.anchor_label}
		/>
	</div>
{/each}
