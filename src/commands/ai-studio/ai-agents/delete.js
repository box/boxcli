'use strict';

const { Args } = require('@oclif/core');
const BoxCommand = require('../../../box-command');

class AiStudioAiAgentsDeleteCommand extends BoxCommand {
	async run() {
		const { args } = await this.parse(AiStudioAiAgentsDeleteCommand);
		await this.tsClient.aiStudio.deleteAiAgentById(args.id);
		this.info(`Deleted ai studio ai agent ${args.id}`);
	}
}

AiStudioAiAgentsDeleteCommand.description = 'Delete a Box AI Studio agent';
AiStudioAiAgentsDeleteCommand.examples = [
	'box ai-studio:ai-agents:delete 1234',
];
AiStudioAiAgentsDeleteCommand._endpoint = 'delete_ai_agents_id';

AiStudioAiAgentsDeleteCommand.flags = {
	...BoxCommand.flags,
};

AiStudioAiAgentsDeleteCommand.args = {
	id: Args.string({
		name: 'id',
		required: true,
		hidden: false,
		description: 'ID of the AI agent to delete',
	}),
};

module.exports = AiStudioAiAgentsDeleteCommand;
