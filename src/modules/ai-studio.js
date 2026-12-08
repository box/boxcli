'use strict';

const { Flags } = require('@oclif/core');
const utilities = require('../util');
const {
	serializeAiStudioAgentAsk,
	deserializeAiStudioAgentAsk,
} = require('box-node-sdk/sdk-gen/schemas/aiStudioAgentAsk');
const {
	serializeAiStudioAgentTextGen,
	deserializeAiStudioAgentTextGen,
} = require('box-node-sdk/sdk-gen/schemas/aiStudioAgentTextGen');
const {
	serializeAiStudioAgentExtract,
	deserializeAiStudioAgentExtract,
} = require('box-node-sdk/sdk-gen/schemas/aiStudioAgentExtract');

const AGENT_TYPES = ['ai_agent'];
const AGENT_ACCESS_STATES = [
	'enabled',
	'disabled',
	'enabled_for_selected_users',
];
const ALLOWED_ENTITY_TYPES = ['user', 'group'];
const ALLOWED_ENTITY_KEYS = ['id', 'type'];
const ICON_FILE_NAMES = [
	'logo_boxAi.png',
	'logo_stamp.png',
	'logo_legal.png',
	'logo_finance.png',
	'logo_config.png',
	'logo_handshake.png',
	'logo_analytics.png',
	'logo_classification.png',
];

const CAPABILITIES = {
	ask: {
		field: 'ask',
		label: 'Capability that answers questions about content',
		example:
			'{"type":"ai_agent_ask","access_state":"enabled","description":"Answers questions about contracts"}',
		serialize: serializeAiStudioAgentAsk,
		deserialize: deserializeAiStudioAgentAsk,
	},
	'text-gen': {
		field: 'textGen',
		label: 'Capability that generates text',
		example:
			'{"type":"ai_agent_text_gen","access_state":"enabled","description":"Drafts contract summaries"}',
		serialize: serializeAiStudioAgentTextGen,
		deserialize: deserializeAiStudioAgentTextGen,
	},
	extract: {
		field: 'extract',
		label: 'Capability that extracts metadata from content',
		example:
			'{"type":"ai_agent_extract","access_state":"enabled","description":"Extracts invoice fields"}',
		serialize: serializeAiStudioAgentExtract,
		deserialize: deserializeAiStudioAgentExtract,
	},
};

const CAPABILITY_FLAGS = Object.keys(CAPABILITIES);

/**
 * Turns the global --fields flag into the fields query parameter, which the
 * API reads as the attributes to return.
 *
 * @param {Object} flags Parsed flags
 * @returns {Object} Query parameters with fields, or none
 */
function fieldsQueryParams(flags) {
	return flags.fields ? { fields: flags.fields.split(',') } : {};
}

function parseAllowedEntity(input) {
	const parsed = utilities.parseStringToObject(input, ALLOWED_ENTITY_KEYS);

	if (!parsed.id) {
		throw new Error('--allowed-entity requires an id key.');
	}
	if (!parsed.type) {
		throw new Error('--allowed-entity requires a type key.');
	}
	if (!ALLOWED_ENTITY_TYPES.includes(parsed.type)) {
		throw new Error(
			`Invalid --allowed-entity type '${parsed.type}'. Supported types are ${ALLOWED_ENTITY_TYPES.join(', ')}.`
		);
	}

	return { id: parsed.id, type: parsed.type };
}

function capabilityFlag(flag, update) {
	const { label, example, serialize, deserialize } = CAPABILITIES[flag];
	return Flags.string({
		description: `${label}, as JSON with API field names. type, access_state (enabled or disabled) and description are required. Example: ${example}${update ? `. --${flag} replaces the whole capability` : ''}`,
		parse: (input) =>
			utilities.parseJsonFlag(input, { flag, serialize, deserialize }),
	});
}

/**
 * Flags of an AI agent create or update request.
 *
 * @param {Object} [options] Options
 * @param {boolean} [options.update] Whether the flags are for update, which takes the name as a flag
 * @returns {Object} Flags
 */
function agentFlags({ update = false } = {}) {
	return {
		...(update
			? {
					name: Flags.string({
						description: 'Name of the AI agent',
						required: true,
					}),
				}
			: {}),
		type: Flags.string({
			description: 'Type of the agent. One of: ai_agent',
			options: AGENT_TYPES,
			required: true,
		}),
		'access-state': Flags.string({
			description:
				'Who can use the AI agent. One of: enabled, disabled, enabled_for_selected_users',
			options: AGENT_ACCESS_STATES,
			required: true,
		}),
		'icon-reference': Flags.string({
			description: `Icon of the AI agent, as the URL https://cdn01.boxcdn.net/app-assets/aistudio/avatars/<file_name>, where <file_name> is one of: ${ICON_FILE_NAMES.join(', ')}`,
		}),
		'allowed-entity': Flags.string({
			description: `User or group allowed to use the AI agent. Format: id=ID,type=TYPE, where TYPE is one of: ${ALLOWED_ENTITY_TYPES.join(', ')}. Repeat the flag for several users or groups${update ? '. --allowed-entity replaces the whole list' : ''}`,
			multiple: true,
			parse: parseAllowedEntity,
		}),
		ask: capabilityFlag('ask', update),
		'text-gen': capabilityFlag('text-gen', update),
		extract: capabilityFlag('extract', update),
	};
}

/**
 * Adds the fields of an AI agent create or update request from the passed flags.
 *
 * @param {Object} flags Parsed flags
 * @param {Object} requestBody The request body to add to
 * @returns {Object} The request body
 */
function buildAgentRequestBody(flags, requestBody) {
	requestBody.type = flags.type;
	requestBody.accessState = flags['access-state'];
	if (Object.hasOwn(flags, 'icon-reference')) {
		requestBody.iconReference = flags['icon-reference'];
	}
	if (Object.hasOwn(flags, 'allowed-entity')) {
		requestBody.allowedEntities = flags['allowed-entity'];
	}
	for (const flag of CAPABILITY_FLAGS) {
		if (Object.hasOwn(flags, flag)) {
			requestBody[CAPABILITIES[flag].field] = flags[flag];
		}
	}
	return requestBody;
}

module.exports = {
	CAPABILITY_FLAGS,
	fieldsQueryParams,
	agentFlags,
	buildAgentRequestBody,
};
