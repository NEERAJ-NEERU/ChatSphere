const { Server } = require('socket.io')
const jwt = require('jsonwebtoken')
const { saveMessage } = require('../controllers/messageController')

const secret = process.env.JWT_SECRET || 'supersecretkey'

const verifyToken = token => jwt.verify(token, secret)

const socketHandler = server => {
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  })

  const onlineUsers = {}
  const typingUsersByRoom = {}

  const emitOnlineUsers = () => {
    io.emit('onlineUsers', Object.values(onlineUsers))
  }

  const emitTypingUpdate = (roomName) => {
    const users = typingUsersByRoom[roomName] ? [...typingUsersByRoom[roomName]] : []
    io.to(roomName).emit('typing', { roomName, usernames: users })
  }

  io.on('connection', socket => {
    const token = socket.handshake?.auth?.token

    if (!token) {
      socket.emit('socketError', { message: 'Authentication required.' })
      socket.disconnect(true)
      return
    }

    let decoded
    try {
      decoded = verifyToken(token)
    } catch (error) {
      socket.emit('socketError', { message: 'Invalid or expired token.' })
      socket.disconnect(true)
      return
    }

    socket.data.user = {
      id: decoded.id,
      username: decoded.username,
      email: decoded.email,
      avatarUrl: decoded.avatarUrl || '',
    }

    socket.data.username = socket.data.user.username
    onlineUsers[socket.id] = socket.data.username
    emitOnlineUsers()

    socket.on('setUsername', username => {
      if (!username) {
        return
      }

      socket.data.username = username
      onlineUsers[socket.id] = username
      emitOnlineUsers()
    })

    socket.on('joinRoom', roomName => {
      if (roomName) {
        socket.join(roomName)
        socket.emit('joinedRoom', roomName)
      }
    })

    socket.on('leaveRoom', roomName => {
      if (roomName) {
        socket.leave(roomName)
        if (typingUsersByRoom[roomName] && socket.data.username) {
          typingUsersByRoom[roomName].delete(socket.data.username)
          emitTypingUpdate(roomName)
        }
      }
    })

    socket.on('typing', ({ roomName, isTyping }) => {
      const username = socket.data.username
      if (!roomName || !username) {
        return
      }

      if (!typingUsersByRoom[roomName]) {
        typingUsersByRoom[roomName] = new Set()
      }

      if (isTyping) {
        typingUsersByRoom[roomName].add(username)
      } else {
        typingUsersByRoom[roomName].delete(username)
      }

      socket.to(roomName).emit('typing', {
        roomName,
        usernames: [...typingUsersByRoom[roomName]],
      })
    })

    socket.on('sendMessage', async payload => {
      try {
        const message = await saveMessage({
          ...payload,
          username: socket.data.username,
        })
        io.to(payload.roomName).emit('newMessage', message)
      } catch (error) {
        console.error('Socket sendMessage error:', error)
        socket.emit('socketError', { message: error.message || 'Unable to send message.' })
      }
    })

    socket.on('disconnect', reason => {
      console.log('Socket disconnected:', socket.id, reason)

      if (socket.data.username) {
        Object.keys(typingUsersByRoom).forEach(roomName => {
          typingUsersByRoom[roomName].delete(socket.data.username)
          emitTypingUpdate(roomName)
        })
      }

      delete onlineUsers[socket.id]
      emitOnlineUsers()
    })
  })

  return io
}

module.exports = socketHandler
