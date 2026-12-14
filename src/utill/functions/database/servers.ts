import { db_server, log } from '~/utill'
import { pool } from './pool'

export async function getServerByID(id: string) {
	try {
		const rows = await pool.query<db_server[]>('SELECT * FROM servers WHERE id = ?', [id])
		return rows.length > 0 ? rows[0] : null
	} catch (err) {
		log.error(`Error fetching servers by id: ${err}`)
		return null
	}
}

export async function getServersByType(type: db_server['type']) {
	try {
		const rows = await pool.query<db_server[]>('SELECT * FROM servers WHERE type = ?', [type])
		return rows.length > 0 ? rows : null
	} catch (err) {
		log.error(`Error fetching servers by type: ${err}`)
		return null
	}
}

export async function getAllServers() {
	try {
		const rows = await pool.query<db_server[]>('SELECT * FROM servers WHERE online = true')
		return rows.length > 0 ? rows : null
	} catch (err) {
		log.error(`Error fetching servers: ${err}`)
		return null
	}
}

export async function getAllServersAll() {
	try {
		const rows = await pool.query<db_server[]>('SELECT * FROM servers')
		return rows.length > 0 ? rows : null
	} catch (err) {
		log.error(`Error fetching all servers: ${err}`)
		return null
	}
}

export async function getAllServerNames() {
	try {
		const rows = await pool.query<{ name: string }[]>('SELECT id, name FROM servers')
		return rows.length > 0 ? rows : null
	} catch (err) {
		log.error(`Error fetching server names: ${err}`)
		return null
	}
}

export async function createServer(id: string) {
	try {
		const result = await pool.query('INSERT INTO servers (id) VALUES (?)', [id])
		return { id: result.insertId.toString() }
	} catch (err) {
		log.error(`Error creating player profile: ${err}`)
		return null
	}
}

// removes a server and its online player rows, so it disappears from the player list and /online
export async function deleteServer(id: string): Promise<boolean> {
	let conn

	try {
		conn = await pool.getConnection()
		await conn.beginTransaction()
		await conn.query('DELETE FROM online_players WHERE server = ?', [id])
		const result = await conn.query('DELETE FROM servers WHERE id = ?', [id])
		await conn.commit()
		return result.affectedRows > 0
	} catch (err) {
		if (conn) await conn.rollback()
		log.error(`Error deleting server: ${err}`)
		return false
	} finally {
		if (conn) conn.release()
	}
}

export async function updateServer(id: string, newServer: db_server) {
	try {
		await pool.query(
			`UPDATE servers
       SET name = ?,
           emoji = ?,
           host = ?,
           game_port = ?,
           port = ?,
           user = ?,
           pass = ?,
           currently_online = ?,
           type = ?
       WHERE id = ?`,
			[
				newServer.name,
				newServer.emoji,
				newServer.host,
				newServer.game_port,
				newServer.port,
				newServer.user,
				newServer.pass,
				newServer.currently_online,
				newServer.type,
				id
			]
		)

		const rows = await pool.query<db_server[]>('SELECT * FROM servers WHERE id = ?', [id])
		return rows[0] || null
	} catch (err) {
		log.error(`Error updating server profile: ${err}`)
		return false
	}
}
