import { assert, describe, test } from 'vitest';

import { BaselinePointer } from '#routes/docs/benchmarks/benchmark_baseline_pointer.svelte.ts';

// a pointer event as the handlers read it: its kind of pointer, and a target in a row
// that publishes `key`, or in none
const to_event = (pointerType: string, key?: string): PointerEvent =>
	({
		pointerType,
		target: {
			closest: () => (key === undefined ? null : { dataset: { baselineKey: key } })
		}
	}) as unknown as PointerEvent;

describe('BaselinePointer', () => {
	test('a mouse over a row anchors it while there, and leaving falls back to the pin', () => {
		const pointer = new BaselinePointer();
		pointer.click(to_event('mouse', 'tsv'));
		pointer.pointerover(to_event('mouse', 'prettier'));
		assert.strictEqual(pointer.anchor('biome'), 'prettier');
		pointer.pointerleave(to_event('mouse'));
		assert.strictEqual(pointer.anchor('biome'), 'tsv');
	});

	test('a tap changes the anchor once, to the row tapped, with no other in between', () => {
		const pointer = new BaselinePointer();
		const seen: Array<string | undefined> = [];
		// over, a touch's leave as the finger lifts, then the click
		pointer.pointerover(to_event('touch', 'prettier'));
		seen.push(pointer.anchor('tsv'));
		pointer.pointerleave(to_event('touch'));
		seen.push(pointer.anchor('tsv'));
		pointer.click(to_event('touch', 'prettier'));
		seen.push(pointer.anchor('tsv'));
		assert.deepStrictEqual(seen, ['tsv', 'tsv', 'prettier']);
	});

	test('a click on no row keeps the pin', () => {
		const pointer = new BaselinePointer();
		pointer.click(to_event('mouse', 'tsv'));
		pointer.click(to_event('mouse'));
		assert.strictEqual(pointer.anchor('biome'), 'tsv');
	});
});
