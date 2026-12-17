'use strict';

const { test } = require('@oclif/test');
const { assert } = require('chai');
const sinon = require('sinon');
const BoxCommand = require('../../src/box-command');

describe('Configure environments masking', function () {
	let sandbox;
	let getEnvironmentsStub;
	let updateEnvironmentsStub;

	const RAW_SECRET = 'abcdefghijklmnopqrstuvwxyz123456';
	const MASKED_SECRET = `${'*'.repeat(RAW_SECRET.length - 3)}${RAW_SECRET.slice(-3)}`;

	beforeEach(function () {
		sandbox = sinon.createSandbox();
		getEnvironmentsStub = sandbox.stub(
			BoxCommand.prototype,
			'getEnvironments'
		);
		updateEnvironmentsStub = sandbox.stub(
			BoxCommand.prototype,
			'updateEnvironments'
		);
		updateEnvironmentsStub.resolves();
	});

	afterEach(function () {
		sandbox.restore();
	});

	test.do(() => {
		getEnvironmentsStub.resolves({
			default: 'dev',
			environments: {
				dev: {
					name: 'dev',
					clientSecret: RAW_SECRET,
				},
			},
		});
	})
		.stdout()
		.command(['configure:environments:get'])
		.it(
			'configure:environments:get should not print raw client secrets',
			(ctx) => {
				assert.notInclude(ctx.stdout, RAW_SECRET);
				assert.include(ctx.stdout, MASKED_SECRET);
			}
		);

	test.do(() => {
		getEnvironmentsStub.resolves({
			default: 'dev',
			environments: {
				dev: {
					name: 'dev',
					clientSecret: RAW_SECRET,
				},
			},
		});
	})
		.stdout()
		.command(['configure:environments:update'])
		.it(
			'configure:environments:update should not print raw client secrets',
			(ctx) => {
				assert.notInclude(ctx.stdout, RAW_SECRET);
				assert.include(ctx.stdout, MASKED_SECRET);
			}
		);
});

describe('Configure environments switch-user with --environment', function () {
	let sandbox;
	let updateEnvironmentsStub;
	let environmentsObj;

	beforeEach(function () {
		sandbox = sinon.createSandbox();
		environmentsObj = {
			default: 'prod',
			environments: {
				prod: { name: 'prod', useDefaultAsUser: false },
				staging: { name: 'staging', useDefaultAsUser: false },
			},
		};
		sandbox
			.stub(BoxCommand.prototype, 'getEnvironments')
			.callsFake(() => Promise.resolve(environmentsObj));
		updateEnvironmentsStub = sandbox
			.stub(BoxCommand.prototype, 'updateEnvironments')
			.resolves();
	});

	afterEach(function () {
		sandbox.restore();
	});

	test.stderr()
		.command([
			'configure:environments:switch-user',
			'12345',
			'--environment=staging',
		])
		.it(
			'should update the selected environment and keep the stored default',
			() => {
				const saved = updateEnvironmentsStub.firstCall.args[0];
				assert.equal(saved.default, 'prod');
				assert.equal(saved.environments.staging.defaultAsUserId, '12345');
				assert.isTrue(saved.environments.staging.useDefaultAsUser);
				assert.isFalse(saved.environments.prod.useDefaultAsUser);
			}
		);

	test.env({ BOX_ENVIRONMENT: 'staging' })
		.stderr()
		.command(['configure:environments:switch-user', '12345'])
		.it('should honor BOX_ENVIRONMENT', () => {
			const saved = updateEnvironmentsStub.firstCall.args[0];
			assert.equal(saved.default, 'prod');
			assert.equal(saved.environments.staging.defaultAsUserId, '12345');
			assert.isUndefined(saved.environments.prod.defaultAsUserId);
		});
});
