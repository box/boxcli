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

function askCapability(accessState, description) {
	return JSON.stringify({
		type: 'ai_agent_ask',
		access_state: accessState,
		description,
	});
}

async function createAgent(name) {
	const { output } = await run([
		'ai-studio:ai-agents:create',
		name,
		'--type',
		'ai_agent',
		'--access-state',
		'enabled',
		'--ask',
		askCapability('enabled', 'desc1'),
	]);
	return output;
}

describe('Integration: ai-studio', function () {
	let folder;
	// Agents a case created and has not deleted yet, removed in after when a case fails
	const agentIds = new Set();

	before(async function () {
		folder = await createFolder('0');
	});

	after(async function () {
		try {
			for (const id of agentIds) {
				try {
					await run(['ai-studio:ai-agents:delete', id], {
						json: false,
					});
				} catch {
					// Keep deleting the other agents and the folder
				}
			}
			if (folder) {
				await deleteFolder(folder.id);
			}
		} finally {
			cleanup();
		}
	});

	describe('ai agents', function () {
		const name = uniqueName();
		let agent;

		it('ai-studio:ai-agents:create creates an agent with an ask capability', async function () {
			agent = await createAgent(name);
			agentIds.add(agent.id);
			assert.equal(agent.type, 'ai_agent');
			assert.equal(agent.name, name);
		});

		it('ai-studio:ai-agents lists the created agent', async function () {
			const { output } = await run(['ai-studio:ai-agents']);
			assert.equal(output[0].type, 'ai_agent');
			assert.isTrue(output.some((item) => item.id === agent.id));
		});

		it('ai-studio:ai-agents:get returns the agent and its ask capability', async function () {
			const { output } = await run([
				'ai-studio:ai-agents:get',
				agent.id,
				'--fields',
				'ask',
			]);
			assert.equal(output.id, agent.id);
			assert.equal(output.ask.access_state, 'enabled');
			assert.equal(output.ask.description, 'desc1');

			const { output: stored } = await run([
				'ai-studio:ai-agents:get',
				agent.id,
			]);
			assert.equal(stored.name, name);
			assert.equal(stored.access_state, 'enabled');
		});

		it('ai-studio:ai-agents:update disables the ask capability', async function () {
			const { output } = await run([
				'ai-studio:ai-agents:update',
				agent.id,
				'--name',
				name,
				'--type',
				'ai_agent',
				'--access-state',
				'enabled',
				'--ask',
				askCapability('disabled', 'desc2'),
			]);
			assert.equal(output.access_state, 'enabled');
			assert.equal(output.ask.access_state, 'disabled');
			assert.equal(output.ask.description, 'desc2');

			const { output: stored } = await run([
				'ai-studio:ai-agents:get',
				agent.id,
				'--fields',
				'ask',
			]);
			assert.equal(stored.ask.access_state, 'disabled');
			assert.equal(stored.ask.description, 'desc2');
		});

		it('ai-studio:ai-agents:delete deletes the agent', async function () {
			await run(['ai-studio:ai-agents:delete', agent.id], {
				json: false,
			});
			agentIds.delete(agent.id);

			const { output } = await run(['ai-studio:ai-agents']);
			assert.isFalse(output.some((item) => item.id === agent.id));
		});
	});

	it('ai:ask answers with a created agent as the AI agent', async function () {
		const agent = await createAgent(uniqueName());
		agentIds.add(agent.id);
		const file = await uploadFile(folder.id);

		const { output } = await run([
			'ai:ask',
			'--items',
			`id=${file.id},type=file,content=The Sun rises in the east.`,
			'--prompt',
			'Which direction does the Sun rise?',
			'--ai-agent',
			JSON.stringify({ type: 'ai_agent_id', id: agent.id }),
			'--raw-json',
		]);
		assert.include(output.answer, 'east');
		assert.equal(output.completion_reason, 'done');
		assert.isAbove(output.ai_agent_info.models.length, 0);

		await run(['ai-studio:ai-agents:delete', agent.id], { json: false });
		agentIds.delete(agent.id);
	});
});
