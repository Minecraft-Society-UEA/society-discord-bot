import { EmbedBuilder, PermissionFlagsBits } from 'discord.js'
import { createCommandConfig } from 'robo.js'
import type { AutocompleteInteraction, ChatInputCommandInteraction } from 'discord.js'
import type { CommandOptions, CommandResult } from 'robo.js'
import { getAllServersAll, getServerByID, deleteServer, db_server, log } from '~/utill'

export const config = createCommandConfig({
	description: 'Remove a server from the bot (does not touch the server itself)',
	contexts: ['Guild'],
	integrationTypes: ['GuildInstall'],
	options: [
		{
			name: 'server',
			description: 'the server to remove, picked from the servers the bot knows about',
			type: 'string',
			required: true,
			autocomplete: true
		},
		{
			name: 'confirm',
			description: 'Set to true to confirm — the server is removed from the bot straight away',
			type: 'boolean',
			required: true
		}
	],
	defaultMemberPermissions: PermissionFlagsBits.Administrator
} as const)

// lists every server in the database (including ones marked offline), not just the hardcoded dropdown
export const autocomplete = async (interaction: AutocompleteInteraction) => {
	const typed = interaction.options.getFocused().toLowerCase()
	const servers = ((await getAllServersAll()) ?? []) as db_server[]

	return servers
		.filter((s) => `${s.name ?? ''} ${s.id}`.toLowerCase().includes(typed))
		.slice(0, 25)
		.map((s) => ({ name: `${s.name ?? 'Unnamed'} (${s.id})`.slice(0, 100), value: s.id }))
}

export default async (
	interaction: ChatInputCommandInteraction,
	options: CommandOptions<typeof config>
): Promise<CommandResult> => {
	if (!options.confirm) {
		return {
			embeds: [
				new EmbedBuilder()
					.setColor('Orange')
					.setTitle('⚠️ Cancelled')
					.setDescription('Set `confirm` to `true` to remove the server from the bot.')
			],
			flags: ['Ephemeral']
		}
	}

	const server_id = options.server as string
	const server = await getServerByID(server_id)
	if (!server) {
		return {
			embeds: [
				new EmbedBuilder()
					.setColor('Red')
					.setTitle('❌ Server not found')
					.setDescription(`No server with ID \`${server_id}\`. Pick one from the list as you type.`)
			],
			flags: ['Ephemeral']
		}
	}

	const deleted = await deleteServer(server_id)
	if (!deleted) {
		return {
			embeds: [new EmbedBuilder().setColor('Red').setTitle('❌ Delete failed').setDescription('Check the bot logs.')],
			flags: ['Ephemeral']
		}
	}

	log.msg(`Admin removed server ${server.name ?? server_id} (${server_id}) from the bot`)
	return {
		embeds: [
			new EmbedBuilder()
				.setColor('Green')
				.setTitle('🗑️ Server removed')
				.setDescription(
					`**${server.name ?? server_id}** has been removed from the bot. It will drop off the player list within a few seconds.`
				)
		],
		flags: ['Ephemeral']
	}
}
