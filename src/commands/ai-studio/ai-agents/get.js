'use strict';

const { Args } = require('@oclif/core');
const BoxCommand = require('../../../box-command');
const { fieldsQueryParams } = require('../../../modules/ai-studio');

class AiStudioAiAgentsGetCommand extends BoxCommand {
	async run() {
		const { flags, args } = await this.parse(AiStudioAiAgentsGetCommand);
		const agent = await this.tsClient.aiStudio.getAiAgentById(args.id, {
			queryParams: fieldsQueryParams(flags),
		});
		await this.output(agent.rawData ?? agent);
	}
}

AiStudioAiAgentsGetCommand.description =
	'Get a Box AI Studio agent. --fields is also sent to the API as the attributes to return, such as ask, text_gen or extract for the configuration of a capability';
AiStudioAiAgentsGetCommand.examples = [
	'box ai-studio:ai-agents:get 1234',
	'box ai-studio:ai-agents:get 1234 --fields ask',
];
AiStudioAiAgentsGetCommand._endpoint = 'get_ai_agents_id';

AiStudioAiAgentsGetCommand.flags = {
	...BoxCommand.flags,
};

AiStudioAiAgentsGetCommand.args = {
	id: Args.string({
		name: 'id',
		required: true,
		hidden: false,
		description: 'ID of the AI agent',
	}),
};

module.exports = AiStudioAiAgentsGetCommand;
