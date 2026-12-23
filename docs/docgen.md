`box docgen`
============

Generate documents with Box Doc Gen and track their batches and jobs

* [`box docgen:batch-jobs:get ID`](#box-docgenbatch-jobsget-id)
* [`box docgen:batches:create`](#box-docgenbatchescreate)
* [`box docgen:jobs`](#box-docgenjobs)
* [`box docgen:jobs:get ID`](#box-docgenjobsget-id)
* [`box docgen:jobs:list`](#box-docgenjobslist)

## `box docgen:batch-jobs:get ID`

List the Box Doc Gen jobs of a batch, one job per generated document, with the status of each (submitted, pending, completed, completed_with_error or failed), its output file once generated, and the errors and warnings of a failed job

```
USAGE
  $ box docgen:batch-jobs:get ID [-t <value>] [--as-user <value>] [--no-color] [--json | --csv] [-s | --save-to-file-path
    <value>] [--fields <value>] [--bulk-file-path <value>] [-h] [-v] [-y] [-q] [--max-items <value>]

ARGUMENTS
  ID  ID of the Box Doc Gen batch, as returned by docgen:batches:create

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
      --max-items=<value>          A value that indicates the maximum number of results to return. This only specifies a
                                   maximum boundary and will not guarantee the minimum number of results returned. When
                                   the max-items (x) is greater than 1000, then the maximum ceil(x/1000) requests will
                                   be made.
      --no-color                   Turn off colors for logging
      --save-to-file-path=<value>  Override default file path to save report

DESCRIPTION
  List the Box Doc Gen jobs of a batch, one job per generated document, with the status of each (submitted, pending,
  completed, completed_with_error or failed), its output file once generated, and the errors and warnings of a failed
  job

EXAMPLES
  $ box docgen:batch-jobs:get 12345

  $ box docgen:batch-jobs:get 12345 --max-items 50
```

_See code: [src/commands/docgen/batch-jobs/get.js](https://github.com/box/boxcli/blob/v4.11.1/src/commands/docgen/batch-jobs/get.js)_

## `box docgen:batches:create`

Generate documents from a Box Doc Gen template. Creates a Box Doc Gen batch with one job per --document-generation-data value; each job writes one output file to the destination folder. Generation runs asynchronously: the command returns the batch ID, and docgen:batch-jobs:get <batch_id> or docgen:jobs:get <job_id> shows each job until its status is completed, completed_with_error or failed

```
USAGE
  $ box docgen:batches:create --file-id <value> --input-source api --destination-folder-id <value> --output-type <value>
    --document-generation-data <value>... [-t <value>] [--as-user <value>] [--no-color] [--json | --csv] [-s |
    --save-to-file-path <value>] [--fields <value>] [--bulk-file-path <value>] [-h] [-v] [-y] [-q] [--file-version-id
    <value>]

FLAGS
  -h, --help
      Show CLI help

  -q, --quiet
      Suppress any non-error output to stderr

  -s, --save
      Save report to default reports folder on disk

  -t, --token=<value>
      Provide a token to perform this call

  -v, --verbose
      Show verbose output, which can be helpful for debugging

  -y, --yes
      Automatically respond yes to all confirmation prompts

  --as-user=<value>
      Provide an ID for a user

  --bulk-file-path=<value>
      File path to bulk .csv or .json objects

  --csv
      Output formatted CSV

  --destination-folder-id=<value>
      (required) ID of the folder the generated documents are saved to

  --document-generation-data=<value>...
      (required) Data of one document to generate, as JSON with API field names: generated_file_name (file name of the
      output file) and user_input (object with the values for the template tags) are required, external_id (your own
      identifier, returned on the job for correlation; not unique and not a Box ID) is optional. Repeat the flag for
      several documents. Example: {"generated_file_name":"Invoice","user_input":{"company":"Acme"}}

  --fields=<value>
      Comma separated list of fields to show

  --file-id=<value>
      (required) ID of the Box Doc Gen template file

  --file-version-id=<value>
      ID of the version of the template file to use

  --input-source=<option>
      (required) Source of the input. One of: api (required for all API-based document generation requests)
      <options: api>

  --json
      Output formatted JSON

  --no-color
      Turn off colors for logging

  --output-type=<value>
      (required) Type of the output file, such as pdf or docx

  --save-to-file-path=<value>
      Override default file path to save report

DESCRIPTION
  Generate documents from a Box Doc Gen template. Creates a Box Doc Gen batch with one job per
  --document-generation-data value; each job writes one output file to the destination folder. Generation runs
  asynchronously: the command returns the batch ID, and docgen:batch-jobs:get <batch_id> or docgen:jobs:get <job_id>
  shows each job until its status is completed, completed_with_error or failed

EXAMPLES
  $ box docgen:batches:create --file-id 12345 --input-source api --destination-folder-id 67890 --output-type pdf --document-generation-data '{"generated_file_name":"Invoice-Acme","user_input":{"company":"Acme"}}'

  $ box docgen:batches:create --file-id 12345 --file-version-id 22222 --input-source api --destination-folder-id 67890 --output-type docx --document-generation-data '{"generated_file_name":"Invoice-Acme","user_input":{"company":"Acme"},"external_id":"order-1"}' --document-generation-data '{"generated_file_name":"Invoice-Globex","user_input":{"company":"Globex"},"external_id":"order-2"}'
```

_See code: [src/commands/docgen/batches/create.js](https://github.com/box/boxcli/blob/v4.11.1/src/commands/docgen/batches/create.js)_

## `box docgen:jobs`

List all Box Doc Gen jobs of the current user, with the batch, template file, status (submitted, pending, completed, completed_with_error or failed), output file, creator and source of each job

```
USAGE
  $ box docgen:jobs [-t <value>] [--as-user <value>] [--no-color] [--json | --csv] [-s | --save-to-file-path
    <value>] [--fields <value>] [--bulk-file-path <value>] [-h] [-v] [-y] [-q] [--max-items <value>]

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
      --max-items=<value>          A value that indicates the maximum number of results to return. This only specifies a
                                   maximum boundary and will not guarantee the minimum number of results returned. When
                                   the max-items (x) is greater than 1000, then the maximum ceil(x/1000) requests will
                                   be made.
      --no-color                   Turn off colors for logging
      --save-to-file-path=<value>  Override default file path to save report

DESCRIPTION
  List all Box Doc Gen jobs of the current user, with the batch, template file, status (submitted, pending, completed,
  completed_with_error or failed), output file, creator and source of each job

ALIASES
  $ box docgen:jobs:list

EXAMPLES
  $ box docgen:jobs

  $ box docgen:jobs --max-items 100
```

_See code: [src/commands/docgen/jobs/index.js](https://github.com/box/boxcli/blob/v4.11.1/src/commands/docgen/jobs/index.js)_

## `box docgen:jobs:get ID`

Get a Box Doc Gen job, including its batch, template file and version, status (submitted, pending, completed, completed_with_error or failed), output file once generated, and the errors and warnings of a failed job

```
USAGE
  $ box docgen:jobs:get ID [-t <value>] [--as-user <value>] [--no-color] [--json | --csv] [-s | --save-to-file-path
    <value>] [--fields <value>] [--bulk-file-path <value>] [-h] [-v] [-y] [-q]

ARGUMENTS
  ID  ID of the Box Doc Gen job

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
  Get a Box Doc Gen job, including its batch, template file and version, status (submitted, pending, completed,
  completed_with_error or failed), output file once generated, and the errors and warnings of a failed job

EXAMPLES
  $ box docgen:jobs:get 12345
```

_See code: [src/commands/docgen/jobs/get.js](https://github.com/box/boxcli/blob/v4.11.1/src/commands/docgen/jobs/get.js)_

## `box docgen:jobs:list`

List all Box Doc Gen jobs of the current user, with the batch, template file, status (submitted, pending, completed, completed_with_error or failed), output file, creator and source of each job

```
USAGE
  $ box docgen:jobs:list [-t <value>] [--as-user <value>] [--no-color] [--json | --csv] [-s | --save-to-file-path
    <value>] [--fields <value>] [--bulk-file-path <value>] [-h] [-v] [-y] [-q] [--max-items <value>]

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
      --max-items=<value>          A value that indicates the maximum number of results to return. This only specifies a
                                   maximum boundary and will not guarantee the minimum number of results returned. When
                                   the max-items (x) is greater than 1000, then the maximum ceil(x/1000) requests will
                                   be made.
      --no-color                   Turn off colors for logging
      --save-to-file-path=<value>  Override default file path to save report

DESCRIPTION
  List all Box Doc Gen jobs of the current user, with the batch, template file, status (submitted, pending, completed,
  completed_with_error or failed), output file, creator and source of each job

ALIASES
  $ box docgen:jobs:list

EXAMPLES
  $ box docgen:jobs

  $ box docgen:jobs --max-items 100
```
