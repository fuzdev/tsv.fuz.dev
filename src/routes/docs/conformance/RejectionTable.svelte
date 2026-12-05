<script lang="ts">
	import type { RejectionMatrix, RejectionMatrixCell } from './conformance_data.ts';
	import {
		format_count,
		format_coverage_percent,
		format_language
	} from '../benchmarks/benchmark_display.ts';

	const {
		matrices
	}: {
		matrices: Array<RejectionMatrix>;
	} = $props();
</script>

<!-- the share of the set a parser refused, with the count it let through beside it; a
	cell whose engine chose the set is full by construction, so it reads a dimmed `100%`
	as the coverage table's selector cells do -->
{#snippet rejection_cell(cell: RejectionMatrixCell | undefined)}
	<td class="rejection-num">
		{#if !cell}
			—
		{:else if cell.judge}
			<span class="text_40">100%<span class="visually-hidden">{' '}by construction</span></span>
		{:else}
			{format_coverage_percent(cell.rejected_fraction)}
			{#if cell.rejected < cell.total}
				<small class="text_40">+{format_count(cell.total - cell.rejected)}</small>
			{/if}
		{/if}
	</td>
{/snippet}

{#each matrices as matrix (matrix.language)}
	<div class="mb_xl5">
		<h3>Rejecting invalid {format_language(matrix.language)}</h3>
		<div class="benchmarks-table-scroll">
			<table class="benchmarks-table">
				<thead>
					<tr>
						<th scope="col">set</th>
						<th scope="col">files</th>
						{#each matrix.engines as engine (engine.name)}
							<th scope="col" class="rejection-num">
								{engine.name}
								{#if engine.note}<small>({engine.note})</small>{/if}
							</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each matrix.sets as set (set.path)}
						<tr>
							<th scope="row">
								{#if set.label}{set.label}{:else}<code>{set.path}</code>{/if}
							</th>
							<td class="rejection-num">{format_count(set.total)}</td>
							{#each set.cells as cell, i (matrix.engines[i]?.name)}
								{@render rejection_cell(cell)}
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
{/each}

<style>
	.rejection-num {
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
