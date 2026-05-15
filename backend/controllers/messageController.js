const { all, get, run } = require('../config/db')

const getMessagesForRoom = async (req, res) => {
  const { roomId } = req.params

  try {
    const room = await get('SELECT id, name FROM rooms WHERE id = ?', [roomId])
    if (!room) {
      return res.status(404).json({ message: 'Room not found.' })
    }

    const messages = await all(
      `SELECT m.id, m.content, m.createdAt, u.id AS userId, u.username
       FROM messages m
       JOIN users u ON m.userId = u.id
       WHERE m.roomId = ?
       ORDER BY m.createdAt ASC`,
      [roomId],
    )

    res.json({ room, messages })
  } catch (error) {
    console.error('Get room messages error:', error)
    res.status(500).json({ message: 'Unable to fetch messages.' })
  }
}

const createMessage = async (req, res) => {
  const { roomId, content } = req.body
  const user = req.user

  if (!roomId || !content) {
    return res.status(400).json({ message: 'roomId and content are required.' })
  }

  try {
    const room = await get('SELECT id FROM rooms WHERE id = ?', [roomId])
    if (!room) {
      return res.status(404).json({ message: 'Room not found.' })
    }

    const result = await run(
      `INSERT INTO messages (userId, roomId, content) VALUES (?, ?, ?)`,
      [user.id, roomId, content],
    )

    const message = await get(
      `SELECT m.id, m.content, m.createdAt, u.id AS userId, u.username
       FROM messages m
       JOIN users u ON m.userId = u.id
       WHERE m.id = ?`,
      [result.lastID],
    )

    res.status(201).json({ message })
  } catch (error) {
    console.error('Create message error:', error)
    res.status(500).json({ message: 'Unable to send message.' })
  }
}

const saveMessage = async ({ roomName, username, content }) => {
  if (!roomName || !username || !content) {
    throw new Error('roomName, username and content are required')
  }

  const room = await get(
    'SELECT id FROM rooms WHERE name = ?',
    [roomName],
  )
  if (!room) {
    throw new Error('Room not found')
  }

  const user = await get(
    'SELECT id FROM users WHERE username = ?',
    [username],
  )
  if (!user) {
    throw new Error('User not found')
  }

  const result = await run(
    'INSERT INTO messages (userId, roomId, content) VALUES (?, ?, ?)',
    [user.id, room.id, content],
  )

  return {
    id: result.lastID,
    roomId: room.id,
    roomName,
    userId: user.id,
    username,
    content,
    createdAt: new Date().toISOString(),
  }
}

module.exports = {
  getMessagesForRoom,
  createMessage,
  saveMessage,
}
