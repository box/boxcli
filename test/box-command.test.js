'use strict';

const { assert } = require('chai');
const BoxCommand = require('../src/box-command');
const sinon = require('sinon');
const leche = require('leche');
const { test } = require('@oclif/test');
const debug = require('debug');
const { TEST_API_ROOT, isWin } = require('./helpers/test-helper');

describe('BoxCommand', function () {
	const sandbox = sinon.createSandbox();

	afterEach(function () {
		sandbox.verifyAndRestore();
	});

	describe('Command', function () {
		test.nock(TEST_API_ROOT, (api) =>
			api.get('/2.0/users/me').reply(200, {})
		)
			.stdout()
			.stderr()
			.command(['users:get', 'me', '--token=test', '--verbose'])
			.it(
				'should enable framework debugging when verbose flag is passed',
				(context) => {
					debug.disable();
					const debugLines = context.stderr.split('\n');
					assert.include(debugLines[0], 'box:@box/cli:hooks:init');
					assert.include(debugLines[1], 'box-cli:init');
				}
			)
			.timeout(10_000);

		test.nock(TEST_API_ROOT, (api) =>
			api
				.get('/2.0/users/me')
				.matchHeader('X-Box-UA', /client=box-cli\/\d+\.\d+\.\d+/u)
				.matchHeader('User-Agent', /^Box CLI v\d+\.\d+\.\d+$/u)
				.reply(200, {})
		)
			.stdout()
			.stderr()
			.command(['users:get', 'me', '--token=test'])
			.it(
				'should send correct analytics and identification headers with API requests'
			);

		test.nock(TEST_API_ROOT, (api) =>
			api.post('/2.0/collaborations').reply(200, {})
		)
			.stderr()
			.command([
				'folders:collaborations:add',
				'0',
				'--previewer',
				'--token=test',
				'--save',
			])
			.it(
				'should save output to file named with valid characters',
				(context) => {
					assert.include(
						context.stderr,
						'folders-collaborations-add'
					);
					const stderr = isWin()
						? context.stderr.replace(':', '')
						: context.stderr;
					assert.notInclude(stderr, ':');
				}
			);

		describe('As-User', function () {
			test.nock(TEST_API_ROOT, (api) =>
				api
					.get('/2.0/users/me')
					.matchHeader('As-user', '12345')
					.reply(200, {})
			)
				.stdout()
				.stderr()
				.command(['users:get', 'me', '--token=test', '--as-user=12345'])
				.it('should send as-user header when --as-user flag is passed');
		});
	});

	describe('Environment selection', function () {
		const environmentsObj = {
			default: 'prod',
			environments: {
				prod: { name: 'prod', authMethod: 'jwt' },
				staging: { name: 'staging', authMethod: 'ccg' },
			},
		};

		describe('_withSelectedEnvironment()', function () {
			let cmd;

			beforeEach(function () {
				cmd = new BoxCommand([], {});
			});

			it('should return environments unchanged when no environment is selected', function () {
				cmd.flags = {};
				assert.strictEqual(
					cmd._withSelectedEnvironment(environmentsObj),
					environmentsObj
				);
			});

			it('should override the default environment without mutating the stored object', function () {
				cmd.flags = { environment: 'staging' };
				const result = cmd._withSelectedEnvironment(environmentsObj);
				assert.equal(result.default, 'staging');
				assert.strictEqual(
					result.environments,
					environmentsObj.environments
				);
				assert.equal(environmentsObj.default, 'prod');
			});

			it('should throw a helpful error for an unknown environment', function () {
				cmd.flags = { environment: 'nope' };
				assert.throws(
					() => cmd._withSelectedEnvironment(environmentsObj),
					'Environment "nope" not found. Available environments: prod, staging'
				);
			});
		});

		test.stub(BoxCommand.prototype, 'getEnvironments', (stub) => stub.resolves(environmentsObj)
		)
			.stderr()
			.command(['users:get', 'me', '--environment=missing'])
			.it('should fail fast when --environment names an unknown environment', (context) => {
				assert.include(context.stderr, 'Environment "missing" not found');
			});

		test.env({ BOX_ENVIRONMENT: 'from-env-var' })
			.stub(BoxCommand.prototype, 'getEnvironments', (stub) => stub.resolves(environmentsObj)
			)
			.stderr()
			.command(['users:get', 'me'])
			.it('should read the environment from BOX_ENVIRONMENT', (context) => {
				assert.include(
					context.stderr,
					'Environment "from-env-var" not found'
				);
			});
	});

	describe('OAuth token handling with --environment', function () {
		const CLITokenCache = require('../src/token-cache');
		const oauthEnvironments = {
			default: 'prod',
			environments: {
				prod: {
					name: 'prod',
					authMethod: 'oauth20',
					clientId: 'prod-id',
					clientSecret: 'prod-secret',
				},
				staging: {
					name: 'staging',
					authMethod: 'oauth20',
					clientId: 'staging-id',
					clientSecret: 'staging-secret',
				},
			},
		};
		let readEnvironments;
		let writes;
		let acquiredAtMS;

		beforeEach(function () {
			readEnvironments = [];
			writes = [];
			acquiredAtMS = Date.now();
			sandbox
				.stub(BoxCommand.prototype, 'getEnvironments')
				.resolves(oauthEnvironments);
			sandbox.stub(CLITokenCache.prototype, 'read').callsFake(function (
				callback
			) {
				readEnvironments.push(this.environmentName);
				callback(null, {
					accessToken: `access-${this.environmentName}`,
					refreshToken: `refresh-${this.environmentName}`,
					accessTokenTTLMS: 3_600_000,
					acquiredAtMS,
				});
			});
			sandbox.stub(CLITokenCache.prototype, 'write').callsFake(function (
				tokenInfo,
				callback
			) {
				writes.push({ env: this.environmentName, tokenInfo });
				callback();
			});
		});

		test.nock(TEST_API_ROOT, (api) =>
			api
				.get('/2.0/users/me')
				.matchHeader('Authorization', 'Bearer access-staging')
				.reply(200, {})
		)
			.stdout()
			.command(['users:get', 'me', '--environment=staging'])
			.it(
				'should read tokens from the selected environment token cache',
				() => {
					assert.deepEqual([...new Set(readEnvironments)], ['staging']);
				}
			);

		test.do(() => {
			// Token acquired two hours ago, so it has expired and must be refreshed
			acquiredAtMS = Date.now() - 7_200_000;
		})
			.nock(TEST_API_ROOT, (api) =>
				api
					.post(
						'/oauth2/token',
						(body) =>
							body.grant_type === 'refresh_token' &&
							body.refresh_token === 'refresh-staging' &&
							body.client_id === 'staging-id'
					)
					.reply(200, {
						access_token: 'new-access-staging',
						refresh_token: 'new-refresh-staging',
						expires_in: 3600,
						token_type: 'bearer',
					})
					.get('/2.0/users/me')
					.matchHeader('Authorization', 'Bearer new-access-staging')
					.reply(200, {})
			)
			.stdout()
			.command(['users:get', 'me', '--environment=staging'])
			.it(
				'should refresh with the selected environment app and store tokens in its cache',
				() => {
					assert.isNotEmpty(writes);
					for (const write of writes) {
						assert.equal(write.env, 'staging');
					}
					assert.equal(
						writes.at(-1).tokenInfo.refreshToken,
						'new-refresh-staging'
					);
				}
			);
	});

	describe('normalizeDateString()', function () {
		beforeEach(function () {
			// Start clocks at 2018-07-13T12:00:00 UTC for all tests
			sandbox.useFakeTimers(1_531_508_400_000);
		});

		leche.withData(
			{
				'now shorthand': ['now', '2018-07-13T19:00:00+00:00'],
				'zero seconds shorthand': ['0s', '2018-07-13T19:00:00+00:00'],
				'zero minutes shorthand': ['0m', '2018-07-13T19:00:00+00:00'],
				'zero hours shorthand': ['0h', '2018-07-13T19:00:00+00:00'],
				'zero days shorthand': ['0d', '2018-07-13T19:00:00+00:00'],
				'zero weeks shorthand': ['0w', '2018-07-13T19:00:00+00:00'],
				'zero months shorthand': ['0M', '2018-07-13T19:00:00+00:00'],
				'zero years shorthand': ['0y', '2018-07-13T19:00:00+00:00'],
				'adding one second': ['1s', '2018-07-13T19:00:01+00:00'],
				'adding one minute': ['1m', '2018-07-13T19:01:00+00:00'],
				'adding one hour': ['1h', '2018-07-13T20:00:00+00:00'],
				'adding one day': ['1d', '2018-07-14T19:00:00+00:00'],
				'adding one week': ['1w', '2018-07-20T19:00:00+00:00'],
				'adding one month': ['1M', '2018-08-13T19:00:00+00:00'],
				'adding one year': ['1y', '2019-07-13T19:00:00+00:00'],
				'subtracting one second': ['-1s', '2018-07-13T18:59:59+00:00'],
				'subtracting one minute': ['-1m', '2018-07-13T18:59:00+00:00'],
				'subtracting one hour': ['-1h', '2018-07-13T18:00:00+00:00'],
				'subtracting one day': ['-1d', '2018-07-12T19:00:00+00:00'],
				'subtracting one week': ['-1w', '2018-07-06T19:00:00+00:00'],
				'subtracting one month': ['-1M', '2018-06-13T19:00:00+00:00'],
				'subtracting one year': ['-1y', '2017-07-13T19:00:00+00:00'],
				// 'adding time across time zone change': [
				// 	'4M',
				// 	'2018-11-13T20:00:00+00:00'
				// ],
				// 'subtracting time across time zone change': [
				// 	'-5M',
				// 	'2018-02-13T20:00:00+00:00'
				// ],
				'exact time': [
					'2018-01-01T00:00:00-08:00',
					'2018-01-01T08:00:00+00:00',
				],
				'exact time in different timezone': [
					'2018-01-01T02:00:00-06:00',
					'2018-01-01T08:00:00+00:00',
				],
				'exact time with Z offset': [
					'2018-01-01T08:00:00Z',
					'2018-01-01T08:00:00+00:00',
				],
				'exact time with UTC offset': [
					'2018-01-01T08:00:00+00:00',
					'2018-01-01T08:00:00+00:00',
				],
				// 'date only': [
				// 	'2018-07-01',
				// 	'2018-07-01T00:00:00+00:00'
				// ],
				'timestamp string': ['1535336043', '2018-08-27T02:14:03+00:00'],
				'a combination of positive offset shorthands': [
					'1d30s13h',
					'2018-07-15T08:00:30+00:00',
				],
				// 'a combination of negative offset shorthands': [
				// 	'-1y5M30s13h',
				// 	'2017-02-13T05:59:30+00:00'
				// ]
			},
			function (input, expectedOutput) {
				it('should return the full RFC3339 timestamp for the given time', function () {
					let dateTime = BoxCommand.normalizeDateString(input);
					assert.equal(dateTime, expectedOutput);
				});
			}
		);
	});
});
