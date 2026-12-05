// The pointer state behind every re-baselining group and table: a row a mouse is
// over anchors while it is there, and a clicked or tapped row stays the anchor once
// the mouse leaves, until another row is clicked.

import { to_baseline_key } from './benchmark_baseline.ts';

/**
 * One group's or table's re-baselining state, wired to its container's delegated
 * `pointerover`, `pointerleave`, and `click`. Only a mouse hovers: a tap fires
 * `pointerover`, a touch `pointerleave` as the finger lifts, then `click`, so
 * hover followed for every pointer showed the tapped row, the old anchor, and the
 * tapped row again, a flash of other ratios on iOS. Followed for a mouse alone, a
 * tap pins the row it lands on in one change.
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

	pointerover = (event: PointerEvent): void => {
		if (event.pointerType === 'mouse') this.hovered = to_baseline_key(event);
	};
	pointerleave = (event: PointerEvent): void => {
		if (event.pointerType === 'mouse') this.hovered = undefined;
	};
	/** A click on a row with no key (a gap, a disabled placeholder) keeps the pin. */
	click = (event: Event): void => {
		this.pinned = to_baseline_key(event) ?? this.pinned;
	};
}
