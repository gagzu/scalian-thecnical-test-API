import type { UserConfig } from '@commitlint/types';

const expectedTypes = [
	'feat',
	'fix',
	'chore',
	'ci',
	'docs',
	'style',
	'refactor',
	'perf',
	'test',
	'revert',
	'WIP',
];

const headerPattern = new RegExp(`^(${expectedTypes.join('|')}):\\s(.+)`);

const config: UserConfig = {
	parserPreset: {
		parserOpts: {
			headerPattern,
			headerCorrespondence: ['scope', 'type'],
		},
	},
	plugins: [
		{
			rules: {
				'header-match-custom-pattern': parsed => {
					const { scope, type } = parsed;
					if (!scope || !type) {
						return [
							false,
							`Header must match pattern: <type>: <description>` +
								`\nType must be one of: ${expectedTypes.join(', ')}`,
						];
					}
					return [true, ''];
				},
				'type-enum': parsed => {
					const { scope } = parsed;
					if (scope && !expectedTypes.includes(scope)) {
						return [false, `Type must be one of: ${expectedTypes.join(', ')}`];
					}
					return [true, ''];
				},
			},
		},
	],
	rules: {
		'header-match-custom-pattern': [2, 'always'], // Usa la regla personalizada
		'type-enum': [2, 'always', expectedTypes],
	},
};

export default config;
