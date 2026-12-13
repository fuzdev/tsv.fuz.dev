/**
 * `JSON.stringify`'s replacer for a tree the npm parsers return, spelling the two literal values
 * JSON has no form for as `tsv parse` prints them: a BigInt literal's `bigint` `value` as its
 * digits, and a regex literal's `RegExp` (or `null`, where the browser couldn't build it) as `{}`.
 * Without it `JSON.stringify` throws on a `bigint`.
 */
function wire_value_replacer(this: unknown, key: string, value: unknown): unknown {
	if (key !== 'value' || typeof this !== 'object' || this === null) return value;
	const holder = this as Record<string, unknown>;
	if (holder.type !== 'Literal') return value;
	if (typeof value === 'bigint') return String(value);
	return holder.regex !== undefined ? {} : value;
}

/** A parsed tree as the indented JSON the playground shows, its values spelled as `tsv parse` spells them. */
export const stringify_ast = (ast: unknown): string => JSON.stringify(ast, wire_value_replacer, 2);
