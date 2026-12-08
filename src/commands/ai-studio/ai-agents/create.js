'use strict';

const { Args } = require('@oclif/core');
const BoxCommand = require('../../../box-command');
const {
	CAPABILITY_FLAGS,
	agentFlags,
	buildAgentRequestBody,
} = require('../../../modules/ai-studio');

class AiStudioAiAgentsCreateCommand extends BoxCommand {
	async run() {
		const { flags, args } = await this.parse(AiStudioAiAgentsCreateCommand);

		if (!CAPABILITY_FLAGS.some((flag) => Object.hasOwn(flags, flag))) {
			this.error(
				'Please provide at least one of --ask, --text-gen, --extract.'
			);
		}

		const agent = await this.tsClient.aiStudio.createAiAgent(
			buildAgentRequestBody(flags, { name: args.name })
		);
		await this.output(agent.rawData ?? agent);
	}
}

AiStudioAiAgentsCreateCommand.description =
	'Create a Box AI Studio agent. At least one capability is required: --ask, --text-gen or --extract';
AiStudioAiAgentsCreateCommand.examples = [
	'box ai-studio:ai-agents:create "Contracts assistant" --type ai_agent --access-state enabled --ask \'{"type":"ai_agent_ask","access_state":"enabled","description":"Answers questions about contracts"}\'',
	'box ai-studio:ai-agents:create "Invoice extractor" --type ai_agent --access-state enabled_for_selected_users --allowed-entity id=12345,type=group --icon-reference https://cdn01.boxcdn.net/app-assets/aistudio/avatars/logo_finance.png --extract \'{"type":"ai_agent_extract","access_state":"enabled","description":"Extracts invoice fields"}\'',
];
AiStudioAiAgentsCreateCommand._endpoint = 'post_ai_agents';

AiStudioAiAgentsCreateCommand.flags = {
	...BoxCommand.flags,
	...agentFlags(),
};

AiStudioAiAgentsCreateCommand.args = {
	name: Args.string({
		name: 'name',
		required: true,
		hidden: false,
		description: 'Name of the AI agent',
	}),
};

module.exports = AiStudioAiAgentsCreateCommand;
