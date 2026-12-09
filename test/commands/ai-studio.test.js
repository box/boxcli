'use strict';

const { test } = require('@oclif/test');
const { assert } = require('chai');
const os = require('node:os');
const { TEST_API_ROOT, getFixture } = require('../helpers/test-helper');

const AGENT_ID = '1234';
const ICON_REFERENCE =
	'https://cdn01.boxcdn.net/app-assets/aistudio/avatars/logo_legal.png';

const ask = {
	type: 'ai_agent_ask',
	access_state: 'enabled',
	description: 'Answers questions about contracts',
	custom_instructions: 'Cite the clause you rely on',
	suggested_questions: ['When does this contract expire?'],
	basic_text: {
		model: 'azure__openai__gpt_4o_mini',
		num_tokens_for_completion: 8400,
		llm_endpoint_params: { type: 'openai_params', temperature: 0.5 },
	},
};
const textGen = {
	type: 'ai_agent_text_gen',
	access_state: 'disabled',
	description: 'Drafts contract summaries',
	basic_gen: {
		content_template: '---{content}---',
		llm_endpoint_params: { type: 'google_params', top_k: 1 },
	},
};
const extract = {
	type: 'ai_agent_extract',
	access_state: 'enabled',
	description: 'Extracts contract parties and dates',
};

describe('AI Studio', function () {
	describe('ai-studio:ai-agents', function () {
		const response = JSON.parse(getFixture('ai-studio/get_ai_agents'));

		test.nock(TEST_API_ROOT, (api) =>
			api
				.get('/2.0/ai_agents')
				.query({
					mode: 'ask,extract',
					agent_state: 'enabled,enabled_for_selected_users',
					include_box_default: true,
					limit: 10,
				})
				.reply(200, response)
		)
			.stdout()
			.command([
				'ai-studio:ai-agents',
				'--mode=ask',
				'--mode=extract',
				'--agent-state=enabled',
				'--agent-state=enabled_for_selected_users',
				'--include-box-default',
				'--max-items=10',
				'--json',
				'--token=test',
			])
			.it('lists AI agents with filters', (context) => {
				assert.deepEqual(JSON.parse(context.stdout), response.entries);
			});

		test.nock(TEST_API_ROOT, (api) =>
			api
				.get('/2.0/ai_agents')
				.query({ include_box_default: false, limit: 1000 })
				.reply(200, response)
		)
			.stdout()
			.command([
				'ai-studio:ai-agents:list',
				'--no-include-box-default',
				'--json',
				'--token=test',
			])
			.it(
				'sends include_box_default=false with --no-include-box-default',
				(context) => {
					assert.deepEqual(
						JSON.parse(context.stdout),
						response.entries
					);
				}
			);

		test.nock(TEST_API_ROOT, (api) =>
			api
				.get('/2.0/ai_agents')
				.query({ fields: 'name,ask', limit: 1000 })
				.reply(200, response)
		)
			.stdout()
			.command([
				'ai-studio:ai-agents',
				'--fields=name,ask',
				'--json',
				'--token=test',
			])
			.it(
				'sends --fields to the API and shows only those fields',
				(context) => {
					assert.deepEqual(
						JSON.parse(context.stdout),
						response.entries.map(({ type, id, name, ask }) =>
							ask ? { type, id, name, ask } : { type, id, name }
						)
					);
				}
			);

		test.nock(TEST_API_ROOT, (api) =>
			api
				.get('/2.0/ai_agents')
				.query({ limit: 1000 })
				.reply(200, {
					entries: [response.entries[0]],
					limit: 1000,
					next_marker: 'next-page',
				})
				.get('/2.0/ai_agents')
				.query({ limit: 999, marker: 'next-page' })
				.reply(200, { entries: [response.entries[1]], limit: 999 })
		)
			.stdout()
			.command(['ai-studio:ai-agents', '--json', '--token=test'])
			.it('follows next_marker to the next page', (context) => {
				assert.deepEqual(JSON.parse(context.stdout), response.entries);
			});

		test.stderr()
			.command(['ai-studio:ai-agents', '--mode=chat', '--token=test'])
			.it('rejects unsupported modes', (context) => {
				assert.include(
					context.stderr,
					'Expected --mode=chat to be one of: ask, text_gen, extract'
				);
			});

		test.stderr()
			.command([
				'ai-studio:ai-agents',
				'--agent-state=archived',
				'--token=test',
			])
			.it('rejects unsupported agent states', (context) => {
				assert.include(
					context.stderr,
					'Expected --agent-state=archived to be one of: enabled, disabled, enabled_for_selected_users'
				);
			});
	});

	describe('ai-studio:ai-agents:get', function () {
		const response = JSON.parse(getFixture('ai-studio/get_ai_agents_id'));

		test.nock(TEST_API_ROOT, (api) =>
			api.get(`/2.0/ai_agents/${AGENT_ID}`).reply(200, response)
		)
			.stdout()
			.command([
				'ai-studio:ai-agents:get',
				AGENT_ID,
				'--json',
				'--token=test',
			])
			.it('gets an AI agent by ID', (context) => {
				assert.deepEqual(JSON.parse(context.stdout), response);
			});

		test.nock(TEST_API_ROOT, (api) =>
			api
				.get(`/2.0/ai_agents/${AGENT_ID}`)
				.query({ fields: 'ask' })
				.reply(200, response)
		)
			.stdout()
			.command([
				'ai-studio:ai-agents:get',
				AGENT_ID,
				'--fields=ask',
				'--json',
				'--token=test',
			])
			.it(
				'sends --fields to the API and shows only those fields',
				(context) => {
					assert.deepEqual(JSON.parse(context.stdout), {
						type: response.type,
						id: response.id,
						ask: response.ask,
					});
				}
			);
	});

	describe('ai-studio:ai-agents:create', function () {
		const response = JSON.parse(getFixture('ai-studio/post_ai_agents'));

		test.nock(TEST_API_ROOT, (api) =>
			api
				.post('/2.0/ai_agents', {
					type: 'ai_agent',
					name: 'Contracts assistant',
					access_state: 'enabled_for_selected_users',
					icon_reference: ICON_REFERENCE,
					allowed_entities: [
						{ id: '11446498', type: 'user' },
						{ id: '22334455', type: 'group' },
					],
					ask,
					text_gen: textGen,
					extract,
				})
				.reply(200, response)
		)
			.stdout()
			.command([
				'ai-studio:ai-agents:create',
				'Contracts assistant',
				'--type=ai_agent',
				'--access-state=enabled_for_selected_users',
				`--icon-reference=${ICON_REFERENCE}`,
				'--allowed-entity=id=11446498,type=user',
				'--allowed-entity=type=group,id=22334455',
				`--ask=${JSON.stringify(ask)}`,
				`--text-gen=${JSON.stringify(textGen)}`,
				`--extract=${JSON.stringify(extract)}`,
				'--json',
				'--token=test',
			])
			.it(
				'creates an AI agent with every capability and allowed entities',
				(context) => {
					assert.deepEqual(JSON.parse(context.stdout), response);
				}
			);

		test.nock(TEST_API_ROOT, (api) =>
			api
				.post('/2.0/ai_agents', {
					type: 'ai_agent',
					name: 'Contracts assistant',
					access_state: 'enabled',
					ask: {
						type: 'ai_agent_ask',
						access_state: 'enabled',
						description: 'desc1',
					},
				})
				.reply(200, response)
		)
			.stdout()
			.command([
				'ai-studio:ai-agents:create',
				'Contracts assistant',
				'--type=ai_agent',
				'--access-state=enabled',
				'--ask={"type":"ai_agent_ask","access_state":"enabled","description":"desc1"}',
				'--json',
				'--token=test',
			])
			.it(
				'creates an AI agent with only the required fields',
				(context) => {
					assert.deepEqual(JSON.parse(context.stdout), response);
				}
			);

		test.stderr()
			.command([
				'ai-studio:ai-agents:create',
				'Contracts assistant',
				'--type=ai_agent',
				'--access-state=enabled',
				'--token=test',
			])
			.it('requires at least one capability', (context) => {
				assert.include(
					context.stderr,
					'Please provide at least one of --ask, --text-gen, --extract.'
				);
			});

		test.stderr()
			.command([
				'ai-studio:ai-agents:create',
				'Contracts assistant',
				'--access-state=enabled',
				`--extract=${JSON.stringify(extract)}`,
				'--token=test',
			])
			.it('requires --type', (context) => {
				assert.include(context.stderr, 'Missing required flag');
			});

		test.stderr()
			.command([
				'ai-studio:ai-agents:create',
				'Contracts assistant',
				'--type=agent',
				'--access-state=enabled',
				`--extract=${JSON.stringify(extract)}`,
				'--token=test',
			])
			.it('rejects unsupported agent types', (context) => {
				assert.include(
					context.stderr,
					'Expected --type=agent to be one of: ai_agent'
				);
			});

		test.stderr()
			.command([
				'ai-studio:ai-agents:create',
				'Contracts assistant',
				'--type=ai_agent',
				'--access-state=private',
				`--extract=${JSON.stringify(extract)}`,
				'--token=test',
			])
			.it('rejects unsupported access states', (context) => {
				assert.include(
					context.stderr,
					'Expected --access-state=private to be one of: enabled, disabled, enabled_for_selected_users'
				);
			});

		test.stderr()
			.command([
				'ai-studio:ai-agents:create',
				'Contracts assistant',
				'--type=ai_agent',
				'--access-state=enabled_for_selected_users',
				'--allowed-entity=id=11446498,type=enterprise',
				`--extract=${JSON.stringify(extract)}`,
				'--token=test',
			])
			.it('rejects unsupported allowed entity types', (context) => {
				assert.include(
					context.stderr,
					"Invalid --allowed-entity type 'enterprise'. Supported types are user, group."
				);
			});

		test.stderr()
			.command([
				'ai-studio:ai-agents:create',
				'Contracts assistant',
				'--type=ai_agent',
				'--access-state=enabled_for_selected_users',
				'--allowed-entity=type=user',
				`--extract=${JSON.stringify(extract)}`,
				'--token=test',
			])
			.it('requires the id of an allowed entity', (context) => {
				assert.include(
					context.stderr,
					'--allowed-entity requires an id key.'
				);
			});

		test.stderr()
			.command([
				'ai-studio:ai-agents:create',
				'Contracts assistant',
				'--type=ai_agent',
				'--access-state=enabled_for_selected_users',
				'--allowed-entity=id=11446498',
				`--extract=${JSON.stringify(extract)}`,
				'--token=test',
			])
			.it('requires the type of an allowed entity', (context) => {
				assert.include(
					context.stderr,
					'--allowed-entity requires a type key.'
				);
			});

		test.stderr()
			.command([
				'ai-studio:ai-agents:create',
				'Contracts assistant',
				'--type=ai_agent',
				'--access-state=enabled',
				'--ask={"type":"ai_agent_ask","access_state":"enabled","description":"desc1","descripton":"typo"}',
				'--token=test',
			])
			.it('rejects unknown fields in a capability', (context) => {
				assert.include(
					context.stderr,
					'Unknown field "descripton" in --ask.'
				);
			});

		test.stderr()
			.command([
				'ai-studio:ai-agents:create',
				'Contracts assistant',
				'--type=ai_agent',
				'--access-state=enabled',
				'--text-gen={"type":',
				'--token=test',
			])
			.it('rejects invalid JSON in a capability', (context) => {
				assert.include(context.stderr, 'Invalid JSON in --text-gen');
			});
	});

	describe('ai-studio:ai-agents:update', function () {
		const response = JSON.parse(getFixture('ai-studio/put_ai_agents_id'));
		const updatedAsk = {
			type: 'ai_agent_ask',
			access_state: 'disabled',
			description: 'Answers questions about signed contracts',
		};

		test.nock(TEST_API_ROOT, (api) =>
			api
				.put(`/2.0/ai_agents/${AGENT_ID}`, {
					type: 'ai_agent',
					name: 'Contracts assistant v2',
					access_state: 'enabled_for_selected_users',
					icon_reference:
						'https://cdn01.boxcdn.net/app-assets/aistudio/avatars/logo_stamp.png',
					allowed_entities: [{ id: '22334455', type: 'group' }],
					ask: updatedAsk,
				})
				.reply(200, response)
		)
			.stdout()
			.command([
				'ai-studio:ai-agents:update',
				AGENT_ID,
				'--name=Contracts assistant v2',
				'--type=ai_agent',
				'--access-state=enabled_for_selected_users',
				'--icon-reference=https://cdn01.boxcdn.net/app-assets/aistudio/avatars/logo_stamp.png',
				'--allowed-entity=id=22334455,type=group',
				`--ask=${JSON.stringify(updatedAsk)}`,
				'--json',
				'--token=test',
			])
			.it(
				'updates an AI agent with allowed entities and a capability',
				(context) => {
					assert.deepEqual(JSON.parse(context.stdout), response);
				}
			);

		test.nock(TEST_API_ROOT, (api) =>
			api
				.put(`/2.0/ai_agents/${AGENT_ID}`, {
					type: 'ai_agent',
					name: 'Contracts assistant',
					access_state: 'disabled',
					text_gen: textGen,
					extract,
				})
				.reply(200, response)
		)
			.stdout()
			.command([
				'ai-studio:ai-agents:update',
				AGENT_ID,
				'--name=Contracts assistant',
				'--type=ai_agent',
				'--access-state=disabled',
				`--text-gen=${JSON.stringify(textGen)}`,
				`--extract=${JSON.stringify(extract)}`,
				'--json',
				'--token=test',
			])
			.it(
				'updates the text generation and extract capabilities',
				(context) => {
					assert.deepEqual(JSON.parse(context.stdout), response);
				}
			);

		test.stderr()
			.command([
				'ai-studio:ai-agents:update',
				AGENT_ID,
				'--type=ai_agent',
				'--access-state=enabled',
				'--token=test',
			])
			.it('requires --name', (context) => {
				assert.include(context.stderr, 'Missing required flag');
			});

		test.stderr()
			.command([
				'ai-studio:ai-agents:update',
				AGENT_ID,
				'--name=Contracts assistant',
				'--type=ai_agent',
				'--access-state=hidden',
				'--token=test',
			])
			.it('rejects unsupported access states', (context) => {
				assert.include(
					context.stderr,
					'Expected --access-state=hidden to be one of: enabled, disabled, enabled_for_selected_users'
				);
			});

		test.stderr()
			.command([
				'ai-studio:ai-agents:update',
				AGENT_ID,
				'--name=Contracts assistant',
				'--type=ai_agent',
				'--access-state=enabled',
				'--extract={"type":"ai_agent_extract","access_state":"enabled","description":"d","basicText":{}}',
				'--token=test',
			])
			.it('rejects SDK field names in a capability', (context) => {
				assert.include(
					context.stderr,
					'Unknown field "basicText" in --extract.'
				);
			});
	});

	describe('ai-studio:ai-agents:delete', function () {
		test.nock(TEST_API_ROOT, (api) =>
			api.delete(`/2.0/ai_agents/${AGENT_ID}`).reply(204)
		)
			.stderr()
			.command(['ai-studio:ai-agents:delete', AGENT_ID, '--token=test'])
			.it('deletes an AI agent by ID', (context) => {
				assert.equal(
					context.stderr,
					`Deleted ai studio ai agent ${AGENT_ID}${os.EOL}`
				);
			});
	});
});
