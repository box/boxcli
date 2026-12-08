`box ai-studio`
===============

Manage Box AI Studio agents

* [`box ai-studio:ai-agents`](#box-ai-studioai-agents)
* [`box ai-studio:ai-agents:create NAME`](#box-ai-studioai-agentscreate-name)
* [`box ai-studio:ai-agents:delete ID`](#box-ai-studioai-agentsdelete-id)
* [`box ai-studio:ai-agents:get ID`](#box-ai-studioai-agentsget-id)
* [`box ai-studio:ai-agents:list`](#box-ai-studioai-agentslist)
* [`box ai-studio:ai-agents:update ID`](#box-ai-studioai-agentsupdate-id)

## `box ai-studio:ai-agents`

List Box AI Studio agents. --fields is also sent to the API as the attributes to return, such as ask, text_gen or extract for the configuration of a capability

```
USAGE
  $ box ai-studio:ai-agents [-t <value>] [--as-user <value>] [--no-color] [--json | --csv] [-s | --save-to-file-path
    <value>] [--fields <value>] [--bulk-file-path <value>] [-h] [-v] [-y] [-q] [--max-items <value>] [--mode
    ask|text_gen|extract...] [--agent-state enabled|disabled|enabled_for_selected_users...] [--include-box-default]

FLAGS
  -h, --help                       Show CLI help
  -q, --quiet                      Suppress any non-error output to stderr
  -s, --save                       Save report to default reports folder on disk
  -t, --token=<value>              Provide a token to perform this call
  -v, --verbose                    Show verbose output, which can be helpful for debugging
  -y, --yes                        Automatically respond yes to all confirmation prompts
      --agent-state=<option>...    Return only agents in this state. One of: enabled, disabled,
                                   enabled_for_selected_users. Repeat the flag for several states
                                   <options: enabled|disabled|enabled_for_selected_users>
      --as-user=<value>            Provide an ID for a user
      --bulk-file-path=<value>     File path to bulk .csv or .json objects
      --csv                        Output formatted CSV
      --fields=<value>             Comma separated list of fields to show
      --[no-]include-box-default   Include the Box default agents. The API leaves them out when omitted
      --json                       Output formatted JSON
      --max-items=<value>          A value that indicates the maximum number of results to return. This only specifies a
                                   maximum boundary and will not guarantee the minimum number of results returned. When
                                   the max-items (x) is greater than 1000, then the maximum ceil(x/1000) requests will
                                   be made.
      --mode=<option>...           Return only agents with this capability. One of: ask, text_gen, extract. Repeat the
                                   flag for several modes
                                   <options: ask|text_gen|extract>
      --no-color                   Turn off colors for logging
      --save-to-file-path=<value>  Override default file path to save report

DESCRIPTION
  List Box AI Studio agents. --fields is also sent to the API as the attributes to return, such as ask, text_gen or
  extract for the configuration of a capability

ALIASES
  $ box ai-studio:ai-agents:list

EXAMPLES
  $ box ai-studio:ai-agents

  $ box ai-studio:ai-agents --mode ask --mode extract --agent-state enabled --include-box-default
```

_See code: [src/commands/ai-studio/ai-agents/index.js](https://github.com/box/boxcli/blob/v4.11.1/src/commands/ai-studio/ai-agents/index.js)_

## `box ai-studio:ai-agents:create NAME`

Create a Box AI Studio agent. At least one capability is required: --ask, --text-gen or --extract

```
USAGE
  $ box ai-studio:ai-agents:create NAME --type ai_agent --access-state enabled|disabled|enabled_for_selected_users [-t <value>]
    [--as-user <value>] [--no-color] [--json | --csv] [-s | --save-to-file-path <value>] [--fields <value>]
    [--bulk-file-path <value>] [-h] [-v] [-y] [-q] [--icon-reference <value>] [--allowed-entity <value>...] [--ask
    <value>] [--text-gen <value>] [--extract <value>]

ARGUMENTS
  NAME  Name of the AI agent

FLAGS
  -h, --help                       Show CLI help
  -q, --quiet                      Suppress any non-error output to stderr
  -s, --save                       Save report to default reports folder on disk
  -t, --token=<value>              Provide a token to perform this call
  -v, --verbose                    Show verbose output, which can be helpful for debugging
  -y, --yes                        Automatically respond yes to all confirmation prompts
      --access-state=<option>      (required) Who can use the AI agent. One of: enabled, disabled,
                                   enabled_for_selected_users
                                   <options: enabled|disabled|enabled_for_selected_users>
      --allowed-entity=<value>...  User or group allowed to use the AI agent. Format: id=ID,type=TYPE, where TYPE is one
                                   of: user, group. Repeat the flag for several users or groups
      --as-user=<value>            Provide an ID for a user
      --ask=<value>                Capability that answers questions about content, as JSON with API field names. type,
                                   access_state (enabled or disabled) and description are required. Example:
                                   {"type":"ai_agent_ask","access_state":"enabled","description":"Answers questions
                                   about contracts"}
      --bulk-file-path=<value>     File path to bulk .csv or .json objects
      --csv                        Output formatted CSV
      --extract=<value>            Capability that extracts metadata from content, as JSON with API field names. type,
                                   access_state (enabled or disabled) and description are required. Example:
                                   {"type":"ai_agent_extract","access_state":"enabled","description":"Extracts invoice
                                   fields"}
      --fields=<value>             Comma separated list of fields to show
      --icon-reference=<value>     Icon of the AI agent, as the URL
                                   https://cdn01.boxcdn.net/app-assets/aistudio/avatars/<file_name>, where <file_name>
                                   is one of: logo_boxAi.png, logo_stamp.png, logo_legal.png, logo_finance.png,
                                   logo_config.png, logo_handshake.png, logo_analytics.png, logo_classification.png
      --json                       Output formatted JSON
      --no-color                   Turn off colors for logging
      --save-to-file-path=<value>  Override default file path to save report
      --text-gen=<value>           Capability that generates text, as JSON with API field names. type, access_state
                                   (enabled or disabled) and description are required. Example:
                                   {"type":"ai_agent_text_gen","access_state":"enabled","description":"Drafts contract
                                   summaries"}
      --type=<option>              (required) Type of the agent. One of: ai_agent
                                   <options: ai_agent>

DESCRIPTION
  Create a Box AI Studio agent. At least one capability is required: --ask, --text-gen or --extract

EXAMPLES
  $ box ai-studio:ai-agents:create "Contracts assistant" --type ai_agent --access-state enabled --ask '{"type":"ai_agent_ask","access_state":"enabled","description":"Answers questions about contracts"}'

  $ box ai-studio:ai-agents:create "Invoice extractor" --type ai_agent --access-state enabled_for_selected_users --allowed-entity id=12345,type=group --icon-reference https://cdn01.boxcdn.net/app-assets/aistudio/avatars/logo_finance.png --extract '{"type":"ai_agent_extract","access_state":"enabled","description":"Extracts invoice fields"}'
```

_See code: [src/commands/ai-studio/ai-agents/create.js](https://github.com/box/boxcli/blob/v4.11.1/src/commands/ai-studio/ai-agents/create.js)_

## `box ai-studio:ai-agents:delete ID`

Delete a Box AI Studio agent

```
USAGE
  $ box ai-studio:ai-agents:delete ID [-t <value>] [--as-user <value>] [--no-color] [--json | --csv] [-s | --save-to-file-path
    <value>] [--fields <value>] [--bulk-file-path <value>] [-h] [-v] [-y] [-q]

ARGUMENTS
  ID  ID of the AI agent to delete

FLAGS
  -h, --help                       Show CLI help
  -q, --quiet                      Suppress any non-error output to stderr
  -s, --save                       Save report to default reports folder on disk
  -t, --token=<value>              Provide a token to perform this call
  -v, --verbose                    Show verbose output, which can be helpful for debugging
  -y, --yes                        Automatically respond yes to all confirmation prompts
      --as-user=<value>            Provide an ID for a user
      --bulk-file-path=<value>     File path to bulk .csv or .json objects
      --csv                        Output formatted CSV
      --fields=<value>             Comma separated list of fields to show
      --json                       Output formatted JSON
      --no-color                   Turn off colors for logging
      --save-to-file-path=<value>  Override default file path to save report

DESCRIPTION
  Delete a Box AI Studio agent

EXAMPLES
  $ box ai-studio:ai-agents:delete 1234
```

_See code: [src/commands/ai-studio/ai-agents/delete.js](https://github.com/box/boxcli/blob/v4.11.1/src/commands/ai-studio/ai-agents/delete.js)_

## `box ai-studio:ai-agents:get ID`

Get a Box AI Studio agent. --fields is also sent to the API as the attributes to return, such as ask, text_gen or extract for the configuration of a capability

```
USAGE
  $ box ai-studio:ai-agents:get ID [-t <value>] [--as-user <value>] [--no-color] [--json | --csv] [-s | --save-to-file-path
    <value>] [--fields <value>] [--bulk-file-path <value>] [-h] [-v] [-y] [-q]

ARGUMENTS
  ID  ID of the AI agent

FLAGS
  -h, --help                       Show CLI help
  -q, --quiet                      Suppress any non-error output to stderr
  -s, --save                       Save report to default reports folder on disk
  -t, --token=<value>              Provide a token to perform this call
  -v, --verbose                    Show verbose output, which can be helpful for debugging
  -y, --yes                        Automatically respond yes to all confirmation prompts
      --as-user=<value>            Provide an ID for a user
      --bulk-file-path=<value>     File path to bulk .csv or .json objects
      --csv                        Output formatted CSV
      --fields=<value>             Comma separated list of fields to show
      --json                       Output formatted JSON
      --no-color                   Turn off colors for logging
      --save-to-file-path=<value>  Override default file path to save report

DESCRIPTION
  Get a Box AI Studio agent. --fields is also sent to the API as the attributes to return, such as ask, text_gen or
  extract for the configuration of a capability

EXAMPLES
  $ box ai-studio:ai-agents:get 1234

  $ box ai-studio:ai-agents:get 1234 --fields ask
```

_See code: [src/commands/ai-studio/ai-agents/get.js](https://github.com/box/boxcli/blob/v4.11.1/src/commands/ai-studio/ai-agents/get.js)_

## `box ai-studio:ai-agents:list`

List Box AI Studio agents. --fields is also sent to the API as the attributes to return, such as ask, text_gen or extract for the configuration of a capability

```
USAGE
  $ box ai-studio:ai-agents:list [-t <value>] [--as-user <value>] [--no-color] [--json | --csv] [-s | --save-to-file-path
    <value>] [--fields <value>] [--bulk-file-path <value>] [-h] [-v] [-y] [-q] [--max-items <value>] [--mode
    ask|text_gen|extract...] [--agent-state enabled|disabled|enabled_for_selected_users...] [--include-box-default]

FLAGS
  -h, --help                       Show CLI help
  -q, --quiet                      Suppress any non-error output to stderr
  -s, --save                       Save report to default reports folder on disk
  -t, --token=<value>              Provide a token to perform this call
  -v, --verbose                    Show verbose output, which can be helpful for debugging
  -y, --yes                        Automatically respond yes to all confirmation prompts
      --agent-state=<option>...    Return only agents in this state. One of: enabled, disabled,
                                   enabled_for_selected_users. Repeat the flag for several states
                                   <options: enabled|disabled|enabled_for_selected_users>
      --as-user=<value>            Provide an ID for a user
      --bulk-file-path=<value>     File path to bulk .csv or .json objects
      --csv                        Output formatted CSV
      --fields=<value>             Comma separated list of fields to show
      --[no-]include-box-default   Include the Box default agents. The API leaves them out when omitted
      --json                       Output formatted JSON
      --max-items=<value>          A value that indicates the maximum number of results to return. This only specifies a
                                   maximum boundary and will not guarantee the minimum number of results returned. When
                                   the max-items (x) is greater than 1000, then the maximum ceil(x/1000) requests will
                                   be made.
      --mode=<option>...           Return only agents with this capability. One of: ask, text_gen, extract. Repeat the
                                   flag for several modes
                                   <options: ask|text_gen|extract>
      --no-color                   Turn off colors for logging
      --save-to-file-path=<value>  Override default file path to save report

DESCRIPTION
  List Box AI Studio agents. --fields is also sent to the API as the attributes to return, such as ask, text_gen or
  extract for the configuration of a capability

ALIASES
  $ box ai-studio:ai-agents:list

EXAMPLES
  $ box ai-studio:ai-agents

  $ box ai-studio:ai-agents --mode ask --mode extract --agent-state enabled --include-box-default
```

## `box ai-studio:ai-agents:update ID`

Update a Box AI Studio agent. The API requires --name, --type and --access-state on every update. --ask, --text-gen and --extract each replace the whole capability, and --allowed-entity replaces the whole list

```
USAGE
  $ box ai-studio:ai-agents:update ID --name <value> --type ai_agent --access-state enabled|disabled|enabled_for_selected_users
    [-t <value>] [--as-user <value>] [--no-color] [--json | --csv] [-s | --save-to-file-path <value>] [--fields <value>]
    [--bulk-file-path <value>] [-h] [-v] [-y] [-q] [--icon-reference <value>] [--allowed-entity <value>...] [--ask
    <value>] [--text-gen <value>] [--extract <value>]

ARGUMENTS
  ID  ID of the AI agent to update

FLAGS
  -h, --help                       Show CLI help
  -q, --quiet                      Suppress any non-error output to stderr
  -s, --save                       Save report to default reports folder on disk
  -t, --token=<value>              Provide a token to perform this call
  -v, --verbose                    Show verbose output, which can be helpful for debugging
  -y, --yes                        Automatically respond yes to all confirmation prompts
      --access-state=<option>      (required) Who can use the AI agent. One of: enabled, disabled,
                                   enabled_for_selected_users
                                   <options: enabled|disabled|enabled_for_selected_users>
      --allowed-entity=<value>...  User or group allowed to use the AI agent. Format: id=ID,type=TYPE, where TYPE is one
                                   of: user, group. Repeat the flag for several users or groups. --allowed-entity
                                   replaces the whole list
      --as-user=<value>            Provide an ID for a user
      --ask=<value>                Capability that answers questions about content, as JSON with API field names. type,
                                   access_state (enabled or disabled) and description are required. Example:
                                   {"type":"ai_agent_ask","access_state":"enabled","description":"Answers questions
                                   about contracts"}. --ask replaces the whole capability
      --bulk-file-path=<value>     File path to bulk .csv or .json objects
      --csv                        Output formatted CSV
      --extract=<value>            Capability that extracts metadata from content, as JSON with API field names. type,
                                   access_state (enabled or disabled) and description are required. Example:
                                   {"type":"ai_agent_extract","access_state":"enabled","description":"Extracts invoice
                                   fields"}. --extract replaces the whole capability
      --fields=<value>             Comma separated list of fields to show
      --icon-reference=<value>     Icon of the AI agent, as the URL
                                   https://cdn01.boxcdn.net/app-assets/aistudio/avatars/<file_name>, where <file_name>
                                   is one of: logo_boxAi.png, logo_stamp.png, logo_legal.png, logo_finance.png,
                                   logo_config.png, logo_handshake.png, logo_analytics.png, logo_classification.png
      --json                       Output formatted JSON
      --name=<value>               (required) Name of the AI agent
      --no-color                   Turn off colors for logging
      --save-to-file-path=<value>  Override default file path to save report
      --text-gen=<value>           Capability that generates text, as JSON with API field names. type, access_state
                                   (enabled or disabled) and description are required. Example:
                                   {"type":"ai_agent_text_gen","access_state":"enabled","description":"Drafts contract
                                   summaries"}. --text-gen replaces the whole capability
      --type=<option>              (required) Type of the agent. One of: ai_agent
                                   <options: ai_agent>

DESCRIPTION
  Update a Box AI Studio agent. The API requires --name, --type and --access-state on every update. --ask, --text-gen
  and --extract each replace the whole capability, and --allowed-entity replaces the whole list

EXAMPLES
  $ box ai-studio:ai-agents:update 1234 --name "Contracts assistant" --type ai_agent --access-state enabled --ask '{"type":"ai_agent_ask","access_state":"disabled","description":"Answers questions about contracts"}'
```

_See code: [src/commands/ai-studio/ai-agents/update.js](https://github.com/box/boxcli/blob/v4.11.1/src/commands/ai-studio/ai-agents/update.js)_
