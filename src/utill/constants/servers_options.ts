import { CommandOption } from 'robo.js'

export const servers_req = {
	name: 'server',
	description: 'pick the target server',
	type: `string`,
	choices: [
		{
			name: `Hub`,
			value: `31b0d944`
		},
		{
			name: `SMP 2026`,
			value: `626a9019`
		},
		{
			name: `Creative`,
			value: `8dbb710c`
		},
		{
			name: `OLD SMPs`,
			value: `094a4a23`
		},
		{
			name: `Event Hub`,
			value: `827c8691`
		},
		{
			name: `Event Hide and Seek`,
			value: `cf4c507e`
		}
	],
	required: true
} as CommandOption

export const servers_non_req = {
	name: 'server',
	description: 'pick the target server',
	type: `string`,
	choices: [
		{
			name: `Hub`,
			value: `31b0d944`
		},
		{
			name: `SMP`,
			value: `a814b3bd`
		},
		{
			name: `Factions`,
			value: `bd04a936`
		}
	],
	required: true
} as CommandOption
