const express = require('express')
const { getRooms } = require('../controllers/roomController')
const { getMessagesForRoom } = require('../controllers/messageController')
const authMiddleware = require('../middleware/authMiddleware')

const router = express.Router()

router.get('/', authMiddleware, getRooms)
router.get('/:roomId/messages', authMiddleware, getMessagesForRoom)

module.exports = router
