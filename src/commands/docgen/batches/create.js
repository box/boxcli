'use strict';

const { Flags } = require('@oclif/core');
const BoxCommand = require('../../../box-command');
const utilities = require('../../../util');
const {
	serializeDocGenDocumentGenerationDataV2025R0,
	deserializeDocGenDocumentGenerationDataV2025R0,
} = require('box-node-sdk/sdk-gen/schemas/v2025R0/docGenDocumentGenerationDataV2025R0');

class DocgenBatchesCreateCommand extends BoxCommand {
	async run() {
		const { flags } = await this.parse(DocgenBatchesCreateCommand);
		const requestBody = {
			file: {
				type: 'file',
				id: flags['file-id'],
			},
			inputSource: flags['input-source'],
			destinationFolder: {
				type: 'folder',
				id: flags['destination-folder-id'],
			},
			outputType: flags['output-type'],
			documentGenerationData: flags['document-generation-data'].map(
				(data) =>
					utilities.parseJsonFlag(data, {
						flag: 'document-generation-data',
						serialize: serializeDocGenDocumentGenerationDataV2025R0,
						deserialize:
							deserializeDocGenDocumentGenerationDataV2025R0,
					})
			),
		};
		if (Object.hasOwn(flags, 'file-version-id')) {
			requestBody.fileVersion = {
				type: 'file_version',
				id: flags['file-version-id'],
			};
		}

		const batch =
			await this.tsClient.docgen.createDocgenBatchV2025R0(requestBody);
		await this.output(batch.rawData ?? batch);
	}
}

DocgenBatchesCreateCommand.description =
	'Generate documents from a Box Doc Gen template. Creates a Box Doc Gen batch with one job per --document-generation-data value; each job writes one output file to the destination folder. Generation runs asynchronously: the command returns the batch ID, and docgen:batch-jobs:get <batch_id> or docgen:jobs:get <job_id> shows each job until its status is completed, completed_with_error or failed';
DocgenBatchesCreateCommand.examples = [
	'box docgen:batches:create --file-id 12345 --input-source api --destination-folder-id 67890 --output-type pdf --document-generation-data \'{"generated_file_name":"Invoice-Acme","user_input":{"company":"Acme"}}\'',
	'box docgen:batches:create --file-id 12345 --file-version-id 22222 --input-source api --destination-folder-id 67890 --output-type docx --document-generation-data \'{"generated_file_name":"Invoice-Acme","user_input":{"company":"Acme"},"external_id":"order-1"}\' --document-generation-data \'{"generated_file_name":"Invoice-Globex","user_input":{"company":"Globex"},"external_id":"order-2"}\'',
];
DocgenBatchesCreateCommand._endpoint = 'post_docgen_batches';

DocgenBatchesCreateCommand.flags = {
	...BoxCommand.flags,
	'file-id': Flags.string({
		description: 'ID of the Box Doc Gen template file',
		required: true,
	}),
	'file-version-id': Flags.string({
		description: 'ID of the version of the template file to use',
	}),
	'input-source': Flags.string({
		description:
			'Source of the input. One of: api (required for all API-based document generation requests)',
		options: ['api'],
		required: true,
	}),
	'destination-folder-id': Flags.string({
		description: 'ID of the folder the generated documents are saved to',
		required: true,
	}),
	'output-type': Flags.string({
		description: 'Type of the output file, such as pdf or docx',
		required: true,
	}),
	'document-generation-data': Flags.string({
		description:
			'Data of one document to generate, as JSON with API field names: generated_file_name (file name of the output file) and user_input (object with the values for the template tags) are required, external_id (your own identifier, returned on the job for correlation; not unique and not a Box ID) is optional. Repeat the flag for several documents. Example: {"generated_file_name":"Invoice","user_input":{"company":"Acme"}}',
		required: true,
		// Not parsed here: bulk mode writes flag values back to argv as strings
		multiple: true,
	}),
};

module.exports = DocgenBatchesCreateCommand;
