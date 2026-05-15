const { all, get } = require('../config/db')

const getRooms = async (req, res) => {
  try {
    const rooms = await all('SELECT id, name FROM rooms ORDER BY name')
    res.json({ rooms })
  } catch (error) {
    console.error('Get rooms error:', error)
    res.status(500).json({ message: 'Unable to fetch rooms.' })
  }
}

const getRoomByName = async roomName => {
  return get('SELECT id, name FROM rooms WHERE name = ?', [roomName])
}

const getRoomById = async roomId => {
  return get('SELECT id, name FROM rooms WHERE id = ?', [roomId])
}

module.exports = {
  getRooms,
  getRoomByName,
  getRoomById,
}
