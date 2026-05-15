const express = require('express')
const { createMessage } = require('../controllers/messageController')
const authMiddleware = require('../middleware/authMiddleware')

const router = express.Router()

router.post('/', authMiddleware, createMessage)

module.exports = router
