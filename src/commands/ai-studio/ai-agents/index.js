'use strict';

const { Flags } = require('@oclif/core');
const BoxCommand = require('../../../box-command');
const PaginationUtilities = require('../../../pagination-utils');
const { fieldsQueryParams } = require('../../../modules/ai-studio');

class AiStudioAiAgentsListCommand extends BoxCommand {
	async run() {
		const { flags } = await this.parse(AiStudioAiAgentsListCommand);
		const queryParams = fieldsQueryParams(flags);

		if (Object.hasOwn(flags, 'mode')) {
			queryParams.mode = flags.mode;
		}
		if (Object.hasOwn(flags, 'agent-state')) {
			queryParams.agentState = flags['agent-state'];
		}
		if (Object.hasOwn(flags, 'include-box-default')) {
			queryParams.includeBoxDefault = flags['include-box-default'];
		}

		const agents = await this.markerPagination(
			(pageQueryParams) =>
				this.tsClient.aiStudio.getAiAgents(pageQueryParams),
			queryParams
		);
		await this.output(agents);
	}
}

AiStudioAiAgentsListCommand.aliases = ['ai-studio:ai-agents:list'];
AiStudioAiAgentsListCommand.description =
	'List Box AI Studio agents. --fields is also sent to the API as the attributes to return, such as ask, text_gen or extract for the configuration of a capability';
AiStudioAiAgentsListCommand.examples = [
	'box ai-studio:ai-agents',
	'box ai-studio:ai-agents --mode ask --mode extract --agent-state enabled --include-box-default',
];
AiStudioAiAgentsListCommand._endpoint = 'get_ai_agents';

AiStudioAiAgentsListCommand.flags = {
	...BoxCommand.flags,
	...PaginationUtilities.flags,
	mode: Flags.string({
		description:
			'Return only agents with this capability. One of: ask, text_gen, extract. Repeat the flag for several modes',
		options: ['ask', 'text_gen', 'extract'],
		multiple: true,
	}),
	'agent-state': Flags.string({
		description:
			'Return only agents in this state. One of: enabled, disabled, enabled_for_selected_users. Repeat the flag for several states',
		options: ['enabled', 'disabled', 'enabled_for_selected_users'],
		multiple: true,
	}),
	'include-box-default': Flags.boolean({
		description:
			'Include the Box default agents. The API leaves them out when omitted',
		allowNo: true,
	}),
};

module.exports = AiStudioAiAgentsListCommand;
