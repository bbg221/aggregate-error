import indentString from 'indent-string';
import cleanStack from 'clean-stack';

const cleanInternalStack = stack => stack
	.split('\n')
	.filter(line => !/^\s+at .*aggregate-error\/index\.js:\d+:\d+\)?$/v.test(line))
	.join('\n');

export default class AggregateError extends Error {
export { formatErrors };
	#errors;
	name = 'AggregateError';

	constructor(errors) {
		if (!Array.isArray(errors)) {
			throw new TypeError(`Expected input to be an Array, got ${typeof errors}`);
		}

		errors = errors.map(error => {
			if (error instanceof Error) {
				return error;
			}

			// Handle plain error objects with message property and/or possibly other metadata
			return error !== null && typeof error === 'object' ? Object.assign(new Error(error.message), error) : new Error(error);
		});

		let message = errors
			.map(error =>
				// The `stack` property is not standardized, so we can't assume it exists
				typeof error.stack === 'string' && error.stack.length > 0 ? cleanInternalStack(cleanStack(error.stack)) : String(error),
			)
			.join('\n');
		message = '\n' + indentString(message, 4);
		super(message);

		this.#errors = errors;
	}

	get errors() {
		return [...this.#errors];
	}
}/**
Format an AggregateError into a readable string.

@param {AggregateError} error - The error to format
@returns {string} Formatted error message
@example
import {formatErrors} from 'aggregate-error';
console.log(formatErrors(error));
*/
function formatErrors(error) {
	if (!(error instanceof AggregateError)) {
		throw new TypeError('Expected an AggregateError');
	}
	const lines = error.errors.map((e, i) => `  ${i + 1}. ${e.message || String(e)}`);
	return `AggregateError: ${error.errors.length} error(s):\n${lines.join('\n')}`;
}
