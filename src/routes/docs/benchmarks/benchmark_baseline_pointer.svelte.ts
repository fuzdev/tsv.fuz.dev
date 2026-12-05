// The pointer state behind every re-baselining group and table: a hovered row
// anchors while the pointer is on it, and a clicked row stays the anchor once the
// pointer leaves, until another row is clicked.

import { to_baseline_key } from './benchmark_baseline.ts';

/**
 * One group's or table's re-baselining state, wired to its container's delegated
 * `pointerover`, `pointerleave`, and `click`. A tap is a hover and a click at once,
 * so on touch it pins the row it lands on.
 */
export class BaselinePointer {
	/** The key of the row under the pointer, if any. */
	hovered: string | undefined = $state(undefined);
	/** The key of the last row clicked, if any. */
	pinned: string | undefined = $state(undefined);

	/**
	 * The anchor: the hovered row, else the pinned one, else `fallback` (the
	 * group's default).
	 */
	anchor = (fallback: string | undefined): string | undefined =>
		this.hovered ?? this.pinned ?? fallback;

	pointerover = (event: Event): void => {
		this.hovered = to_baseline_key(event);
	};
	pointerleave = (): void => {
		this.hovered = undefined;
	};
	/** A click on a row with no key (a gap, a disabled placeholder) keeps the pin. */
	click = (event: Event): void => {
		this.pinned = to_baseline_key(event) ?? this.pinned;
	};
}
