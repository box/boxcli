'use strict';

const { Args } = require('@oclif/core');
const BoxCommand = require('../../../box-command');

class DocgenJobsGetCommand extends BoxCommand {
	async run() {
		const { args } = await this.parse(DocgenJobsGetCommand);
		const job = await this.tsClient.docgen.getDocgenJobByIdV2025R0(
			args.id
		);
		await this.output(job.rawData ?? job);
	}
}

DocgenJobsGetCommand.description =
	'Get a Box Doc Gen job, including its batch, template file and version, status (submitted, pending, completed, completed_with_error or failed), output file once generated, and the errors and warnings of a failed job';
DocgenJobsGetCommand.examples = ['box docgen:jobs:get 12345'];
DocgenJobsGetCommand._endpoint = 'get_docgen_jobs_id';

DocgenJobsGetCommand.flags = {
	...BoxCommand.flags,
};

DocgenJobsGetCommand.args = {
	id: Args.string({
		name: 'id',
		required: true,
		hidden: false,
		description: 'ID of the Box Doc Gen job',
	}),
};

module.exports = DocgenJobsGetCommand;
