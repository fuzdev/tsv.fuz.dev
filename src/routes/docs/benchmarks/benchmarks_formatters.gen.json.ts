import type { Gen } from '@fuzdev/gro/gen.ts';
import { fs } from '@fuzdev/gro/fs.ts';

import { parse_formatter_benchmarks } from './formatter_benchmark_data.ts';

// The formatter comparison harness publishes its numbers as `results.json` (see
// `formatter_benchmark_data.ts`); `npm run update-benchmarks` copies it here, so gen
// reads nothing outside the project.
const RESULTS_PATH = 'src/routes/docs/benchmarks/formatter_results.json';

/**
 * Generate `benchmarks_formatters.json` from the committed copy of the
 * formatter-benchmark harness's `results.json`.
 *
 * A report that doesn't validate fails the task rather than quietly
 * publishing stale or scenario-stripped numbers.
 */
export const gen: Gen = {
	generate: async ({ log }) => {
		const results = await fs.project.read_text(RESULTS_PATH);

		let benchmarks;
		try {
			benchmarks = parse_formatter_benchmarks(JSON.parse(results));
		} catch (error) {
			// name the report: gro names this module, not the file that failed to validate
			throw new Error(`invalid formatter benchmarks report at ${RESULTS_PATH}`, { cause: error });
		}
		log.info(`read ${benchmarks.scenarios.length} tsv scenario(s) from ${RESULTS_PATH}`);
		// indented here: gro's gen formats no JSON (tsv has no JSON formatter yet), so
		// the output is committed exactly as returned, tab-indented like the copied reports
		return JSON.stringify(benchmarks, null, '\t') + '\n';
	},
	inputs: { files: [RESULTS_PATH] }
};
