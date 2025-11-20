const config = {
	'**/*.{ts?(x),mts}': () => 'tsc -p tsconfig.prod.json --noEmit',
	'*.{js,jsx,mjs,cjs,ts,tsx,mts}': [
		'yarn format',
		'yarn lint:fix',
		// TODO: ejecutar los test en un pipeline
		// 'vitest related --run',
	],
};

export default config;
