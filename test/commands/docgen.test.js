'use strict';

const { test } = require('@oclif/test');
const { assert } = require('chai');
const path = require('node:path');
const { TEST_API_ROOT, getFixture } = require('../helpers/test-helper');

const BATCH_ID = '12345';
const JOB_ID = '55501';

const acmeData = {
	generated_file_name: 'Invoice-Acme',
	user_input: {
		company: 'Acme',
		total: 1200,
		items: [{ name: 'Widget', quantity: 3 }],
	},
	external_id: 'order-1',
};
const globexData = {
	generated_file_name: 'Invoice-Globex',
	user_input: { company: 'Globex' },
};

describe('Docgen', function () {
	describe('docgen:batches:create', function () {
		const response = JSON.parse(getFixture('docgen/post_docgen_batches'));

		test.nock(TEST_API_ROOT, (api) =>
			api
				.post('/2.0/docgen_batches', {
					file: { type: 'file', id: '11111' },
					file_version: { id: '22222', type: 'file_version' },
					input_source: 'api',
					destination_folder: { type: 'folder', id: '33333' },
					output_type: 'pdf',
					document_generation_data: [acmeData, globexData],
				})
				.reply(202, response)
		)
			.stdout()
			.command([
				'docgen:batches:create',
				'--file-id=11111',
				'--file-version-id=22222',
				'--input-source=api',
				'--destination-folder-id=33333',
				'--output-type=pdf',
				`--document-generation-data=${JSON.stringify(acmeData)}`,
				`--document-generation-data=${JSON.stringify(globexData)}`,
				'--json',
				'--token=test',
			])
			.it(
				'creates a batch with a file version and several documents',
				(context) => {
					assert.deepEqual(JSON.parse(context.stdout), response);
				}
			);

		test.nock(TEST_API_ROOT, (api) =>
			api
				.post('/2.0/docgen_batches', {
					file: { type: 'file', id: '11111' },
					input_source: 'api',
					destination_folder: { type: 'folder', id: '33333' },
					output_type: 'docx',
					document_generation_data: [
						{
							generated_file_name: 'Invoice',
							user_input: { company: 'Acme' },
						},
					],
				})
				.reply(202, response)
		)
			.stdout()
			.command([
				'docgen:batches:create',
				'--file-id=11111',
				'--input-source=api',
				'--destination-folder-id=33333',
				'--output-type=docx',
				'--document-generation-data={"generated_file_name":"Invoice","user_input":{"company":"Acme"}}',
				'--json',
				'--token=test',
			])
			.it('creates a batch with only the required fields', (context) => {
				assert.deepEqual(JSON.parse(context.stdout), response);
			});

		test.nock(TEST_API_ROOT, (api) => {
			for (const [fileId, folderId] of [
				['11111', '33333'],
				['44444', '55555'],
			]) {
				api.post('/2.0/docgen_batches', {
					file: { type: 'file', id: fileId },
					input_source: 'api',
					destination_folder: { type: 'folder', id: folderId },
					output_type: 'pdf',
					document_generation_data: [acmeData, globexData],
				}).reply(202, response);
			}
		})
			.stdout()
			.stderr()
			.command([
				'docgen:batches:create',
				`--bulk-file-path=${path.join(__dirname, '../fixtures/docgen/bulk_post_docgen_batches.csv')}`,
				'--input-source=api',
				'--output-type=pdf',
				`--document-generation-data=${JSON.stringify(acmeData)}`,
				`--document-generation-data=${JSON.stringify(globexData)}`,
				'--json',
				'--token=test',
			])
			.it(
				'sends --document-generation-data from the command line for every bulk row',
				(context) => {
					assert.deepEqual(JSON.parse(context.stdout), [
						response,
						response,
					]);
				}
			);

		test.stderr()
			.command([
				'docgen:batches:create',
				'--file-id=11111',
				'--input-source=ui',
				'--destination-folder-id=33333',
				'--output-type=pdf',
				`--document-generation-data=${JSON.stringify(globexData)}`,
				'--token=test',
			])
			.it('rejects unsupported input sources', (context) => {
				assert.include(
					context.stderr,
					'Expected --input-source=ui to be one of: api'
				);
			});

		test.stderr()
			.command([
				'docgen:batches:create',
				'--file-id=11111',
				'--destination-folder-id=33333',
				'--output-type=pdf',
				`--document-generation-data=${JSON.stringify(globexData)}`,
				'--token=test',
			])
			.it('requires --input-source', (context) => {
				assert.include(context.stderr, 'Missing required flag');
			});

		test.stderr()
			.command([
				'docgen:batches:create',
				'--file-id=11111',
				'--input-source=api',
				'--destination-folder-id=33333',
				'--output-type=pdf',
				'--token=test',
			])
			.it('requires --document-generation-data', (context) => {
				assert.include(context.stderr, 'Missing required flag');
			});

		test.stderr()
			.command([
				'docgen:batches:create',
				'--file-id=11111',
				'--input-source=api',
				'--destination-folder-id=33333',
				'--output-type=pdf',
				'--document-generation-data={"generated_file_name":"Invoice","user_input":{},"externalid":"order-1"}',
				'--token=test',
			])
			.it(
				'rejects unknown fields in --document-generation-data',
				(context) => {
					assert.include(
						context.stderr,
						'Unknown field "externalid" in --document-generation-data.'
					);
				}
			);

		test.stderr()
			.command([
				'docgen:batches:create',
				'--file-id=11111',
				'--input-source=api',
				'--destination-folder-id=33333',
				'--output-type=pdf',
				'--document-generation-data={"generated_file_name":',
				'--token=test',
			])
			.it(
				'rejects invalid JSON in --document-generation-data',
				(context) => {
					assert.include(
						context.stderr,
						'Invalid JSON in --document-generation-data'
					);
				}
			);
	});

	describe('docgen:batch-jobs:get', function () {
		const response = JSON.parse(
			getFixture('docgen/get_docgen_batch_jobs_id')
		);

		test.nock(TEST_API_ROOT, (api) =>
			api
				.get(`/2.0/docgen_batch_jobs/${BATCH_ID}`)
				.query({ limit: 1000 })
				.reply(200, response)
		)
			.stdout()
			.command([
				'docgen:batch-jobs:get',
				BATCH_ID,
				'--json',
				'--token=test',
			])
			.it('lists the jobs of a batch', (context) => {
				assert.deepEqual(JSON.parse(context.stdout), response.entries);
			});

		test.nock(TEST_API_ROOT, (api) =>
			api
				.get(`/2.0/docgen_batch_jobs/${BATCH_ID}`)
				.query({ limit: 1 })
				.reply(200, { entries: [response.entries[0]], limit: 1 })
		)
			.stdout()
			.command([
				'docgen:batch-jobs:get',
				BATCH_ID,
				'--max-items=1',
				'--json',
				'--token=test',
			])
			.it('sends --max-items as the limit', (context) => {
				assert.deepEqual(JSON.parse(context.stdout), [
					response.entries[0],
				]);
			});

		test.nock(TEST_API_ROOT, (api) =>
			api
				.get(`/2.0/docgen_batch_jobs/${BATCH_ID}`)
				.query({ limit: 1000 })
				.reply(200, {
					entries: [response.entries[0]],
					limit: 1000,
					next_marker: 'next-page',
				})
				.get(`/2.0/docgen_batch_jobs/${BATCH_ID}`)
				.query({ limit: 999, marker: 'next-page' })
				.reply(200, { entries: [response.entries[1]], limit: 999 })
		)
			.stdout()
			.command([
				'docgen:batch-jobs:get',
				BATCH_ID,
				'--json',
				'--token=test',
			])
			.it('follows next_marker to the next page', (context) => {
				assert.deepEqual(JSON.parse(context.stdout), response.entries);
			});
	});

	describe('docgen:jobs', function () {
		const response = JSON.parse(getFixture('docgen/get_docgen_jobs'));

		test.nock(TEST_API_ROOT, (api) =>
			api
				.get('/2.0/docgen_jobs')
				.query({ limit: 1000 })
				.reply(200, response)
		)
			.stdout()
			.command(['docgen:jobs', '--json', '--token=test'])
			.it('lists Doc Gen jobs', (context) => {
				assert.deepEqual(JSON.parse(context.stdout), response.entries);
			});

		test.nock(TEST_API_ROOT, (api) =>
			api
				.get('/2.0/docgen_jobs')
				.query({ limit: 10 })
				.reply(200, { entries: response.entries, limit: 10 })
		)
			.stdout()
			.command([
				'docgen:jobs:list',
				'--max-items=10',
				'--json',
				'--token=test',
			])
			.it('lists Doc Gen jobs with the list alias', (context) => {
				assert.deepEqual(JSON.parse(context.stdout), response.entries);
			});

		test.nock(TEST_API_ROOT, (api) =>
			api
				.get('/2.0/docgen_jobs')
				.query({ limit: 1000 })
				.reply(200, {
					entries: [response.entries[0]],
					limit: 1000,
					next_marker: 'next-page',
				})
				.get('/2.0/docgen_jobs')
				.query({ limit: 999, marker: 'next-page' })
				.reply(200, { entries: [response.entries[1]], limit: 999 })
		)
			.stdout()
			.command(['docgen:jobs', '--json', '--token=test'])
			.it('follows next_marker to the next page', (context) => {
				assert.deepEqual(JSON.parse(context.stdout), response.entries);
			});
	});

	describe('docgen:jobs:get', function () {
		const response = JSON.parse(getFixture('docgen/get_docgen_jobs_id'));

		test.nock(TEST_API_ROOT, (api) =>
			api.get(`/2.0/docgen_jobs/${JOB_ID}`).reply(200, response)
		)
			.stdout()
			.command(['docgen:jobs:get', JOB_ID, '--json', '--token=test'])
			.it('gets a Doc Gen job by ID', (context) => {
				assert.deepEqual(JSON.parse(context.stdout), response);
			});
	});
});
