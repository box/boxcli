'use strict';

const { assert } = require('chai');
const {
	run,
	createFolder,
	uploadFile,
	deleteFolder,
	uniqueName,
	cleanup,
} = require('../helpers');

describe('Integration: docgen', function () {
	let folder;

	before(async function () {
		folder = await createFolder('0');
	});

	after(async function () {
		try {
			if (folder) {
				await deleteFolder(folder.id);
			}
		} finally {
			cleanup();
		}
	});

	describe('batches and jobs', function () {
		let templateFile;
		let destination;
		let batch;
		let jobs;

		before(async function () {
			const name = `${uniqueName()}.pdf`;
			const uploaded = await uploadFile(folder.id, { name });
			const { output: renamed } = await run([
				'files:update',
				uploaded.id,
				'--name',
				`${name}.docx`,
			]);
			assert.equal(renamed.name, `${name}.docx`);
			templateFile = uploaded;
			destination = await createFolder(folder.id);

			// No CLI command marks a file as a Box Doc Gen template
			const { output: template } = await run([
				'request',
				'/docgen_templates',
				'--method',
				'POST',
				'--header',
				'box-version: 2025.0',
				'--body',
				JSON.stringify({ file: { type: 'file', id: templateFile.id } }),
			]);
			assert.isTrue(
				template.statusCode >= 200 && template.statusCode < 300,
				`POST /docgen_templates answered ${template.statusCode}`
			);
		});

		it('docgen:batches:create generates a document from the template', async function () {
			const { output } = await run([
				'docgen:batches:create',
				'--file-id',
				templateFile.id,
				'--input-source',
				'api',
				'--destination-folder-id',
				destination.id,
				'--output-type',
				'pdf',
				'--document-generation-data',
				JSON.stringify({
					generated_file_name: 'test',
					user_input: { abc: 'xyz' },
				}),
			]);
			batch = output;
			assert.notEqual(batch.id, '');
			assert.equal(batch.type, 'docgen_batch');
		});

		it('docgen:batch-jobs:get lists the job of the batch', async function () {
			const { output } = await run(['docgen:batch-jobs:get', batch.id]);
			assert.isAtLeast(output.length, 1);
			const [job] = output;
			assert.notEqual(job.id, '');
			assert.equal(job.type, 'docgen_job');
			assert.equal(job.output_type, 'pdf');
			assert.notEqual(job.status, '');
			assert.equal(job.template_file.id, templateFile.id);
			assert.equal(job.batch.id, batch.id);
		});

		it('docgen:jobs lists the job of the batch', async function () {
			const { output } = await run([
				'docgen:jobs',
				'--max-items',
				'10000',
			]);
			jobs = output;
			const [first] = jobs;
			assert.notEqual(first.batch.id, '');
			assert.notEqual(first.created_by.id, '');
			assert.notEqual(first.enterprise.id, '');
			assert.notEqual(first.id, '');
			assert.notEqual(first.output_type, '');
			assert.notEqual(first.source, '');
			assert.notEqual(first.status, '');
			assert.equal(first.template_file.type, 'file');
			assert.notEqual(first.template_file.id, '');
			assert.equal(first.template_file_version.type, 'file_version');
			assert.notEqual(first.template_file_version.id, '');
			assert.equal(first.type, 'docgen_job');
			assert.isTrue(jobs.some((job) => job.batch.id === batch.id));
		});

		it('docgen:jobs:get returns a job from the list', async function () {
			const listed = jobs.at(-1);
			const { output } = await run(['docgen:jobs:get', listed.id]);
			assert.equal(output.id, listed.id);
			assert.notEqual(output.batch.id, '');
			assert.notEqual(output.output_type, '');
			assert.notEqual(output.status, '');
			assert.equal(output.template_file.type, 'file');
			assert.notEqual(output.template_file.id, '');
			assert.equal(output.template_file_version.type, 'file_version');
			assert.notEqual(output.template_file_version.id, '');
			assert.equal(output.type, 'docgen_job');
		});
	});
});
