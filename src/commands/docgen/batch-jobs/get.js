'use strict';

const { Args } = require('@oclif/core');
const BoxCommand = require('../../../box-command');
const PaginationUtilities = require('../../../pagination-utils');

class DocgenBatchJobsGetCommand extends BoxCommand {
	async run() {
		const { args } = await this.parse(DocgenBatchJobsGetCommand);

		const jobs = await this.markerPagination(
			(pageQueryParams) =>
				this.tsClient.docgen.getDocgenBatchJobByIdV2025R0(args.id, {
					queryParams: pageQueryParams,
				}),
			{}
		);
		await this.output(jobs);
	}
}

DocgenBatchJobsGetCommand.description =
	'List the Box Doc Gen jobs of a batch, one job per generated document, with the status of each (submitted, pending, completed, completed_with_error or failed), its output file once generated, and the errors and warnings of a failed job';
DocgenBatchJobsGetCommand.examples = [
	'box docgen:batch-jobs:get 12345',
	'box docgen:batch-jobs:get 12345 --max-items 50',
];
DocgenBatchJobsGetCommand._endpoint = 'get_docgen_batch_jobs_id';

DocgenBatchJobsGetCommand.flags = {
	...BoxCommand.flags,
	...PaginationUtilities.flags,
};

DocgenBatchJobsGetCommand.args = {
	id: Args.string({
		name: 'id',
		required: true,
		hidden: false,
		description:
			'ID of the Box Doc Gen batch, as returned by docgen:batches:create',
	}),
};

module.exports = DocgenBatchJobsGetCommand;
