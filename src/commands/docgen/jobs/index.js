'use strict';

const BoxCommand = require('../../../box-command');
const PaginationUtilities = require('../../../pagination-utils');

class DocgenJobsListCommand extends BoxCommand {
	async run() {
		await this.parse(DocgenJobsListCommand);

		const jobs = await this.markerPagination(
			(pageQueryParams) =>
				this.tsClient.docgen.getDocgenJobsV2025R0(pageQueryParams),
			{}
		);
		await this.output(jobs);
	}
}

DocgenJobsListCommand.aliases = ['docgen:jobs:list'];
DocgenJobsListCommand.description =
	'List all Box Doc Gen jobs of the current user, with the batch, template file, status (submitted, pending, completed, completed_with_error or failed), output file, creator and source of each job';
DocgenJobsListCommand.examples = [
	'box docgen:jobs',
	'box docgen:jobs --max-items 100',
];
DocgenJobsListCommand._endpoint = 'get_docgen_jobs';

DocgenJobsListCommand.flags = {
	...BoxCommand.flags,
	...PaginationUtilities.flags,
};

module.exports = DocgenJobsListCommand;
