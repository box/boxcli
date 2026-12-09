'use strict';

const { Args } = require('@oclif/core');
const BoxCommand = require('../../../box-command');
const {
	agentFlags,
	buildAgentRequestBody,
} = require('../../../modules/ai-studio');

class AiStudioAiAgentsUpdateCommand extends BoxCommand {
	async run() {
		const { flags, args } = await this.parse(AiStudioAiAgentsUpdateCommand);
		const agent = await this.tsClient.aiStudio.updateAiAgentById(
			args.id,
			buildAgentRequestBody(flags, { name: flags.name })
		);
		await this.output(agent.rawData ?? agent);
	}
}

AiStudioAiAgentsUpdateCommand.description =
	'Update a Box AI Studio agent. The API requires --name, --type and --access-state on every update. --ask, --text-gen and --extract each replace the whole capability, and --allowed-entity replaces the whole list';
AiStudioAiAgentsUpdateCommand.examples = [
	'box ai-studio:ai-agents:update 1234 --name "Contracts assistant" --type ai_agent --access-state enabled --ask \'{"type":"ai_agent_ask","access_state":"disabled","description":"Answers questions about contracts"}\'',
];
AiStudioAiAgentsUpdateCommand._endpoint = 'put_ai_agents_id';

AiStudioAiAgentsUpdateCommand.flags = {
	...BoxCommand.flags,
	...agentFlags({ update: true }),
};

AiStudioAiAgentsUpdateCommand.args = {
	id: Args.string({
		name: 'id',
		required: true,
		hidden: false,
		description: 'ID of the AI agent to update',
	}),
};

module.exports = AiStudioAiAgentsUpdateCommand;
