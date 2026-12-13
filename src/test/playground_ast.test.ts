import { parse_svelte } from '@fuzdev/tsv-wasm/parse';
import { assert, describe, test } from 'vitest';

import { playground_example } from '#routes/docs/playground/playground_example.ts';
import { stringify_ast } from '#routes/docs/playground/playground_ast.ts';

const stringify_source = (source: string): string => {
	const result = parse_svelte(source);
	if (!result.ok) assert.fail(result.error.message);
	return stringify_ast(result.ast);
};

const literals = (json: string): Array<Record<string, unknown>> => {
	const found: Array<Record<string, unknown>> = [];
	JSON.parse(json, (_key, value) => {
		if (value?.type === 'Literal') found.push(value);
		return value;
	});
	return found;
};

describe('stringify_ast', () => {
	test("a BigInt literal's value is its digits", () => {
		const [literal] = literals(stringify_source('<script>\n\tconst a = 10n;\n</script>'));
		assert.include(literal, { value: '10', bigint: '10' });
	});

	test("a regex literal's value is an empty object beside its pattern", () => {
		const [literal] = literals(stringify_source('<script>\n\tconst a = /b/g;\n</script>'));
		assert.deepInclude(literal, { value: {}, regex: { pattern: 'b', flags: 'g' } });
	});

	test('other values are themselves', () => {
		const values = literals(stringify_source("<script>\n\tf(1, 'a', null, true);\n</script>"));
		assert.deepEqual(
			values.map((literal) => literal.value),
			[1, 'a', null, true]
		);
	});

	test("the playground's own example stringifies", () => {
		assert.strictEqual(JSON.parse(stringify_source(playground_example)).type, 'Root');
	});
});
