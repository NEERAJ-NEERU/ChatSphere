const { Server } = require('socket.io')
const { saveMessage } = require('../controllers/messageController')

const socketHandler = server => {
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  })

  io.on('connection', socket => {
    console.log('Socket connected:', socket.id)

    socket.on('joinRoom', roomName => {
      if (roomName) {
        socket.join(roomName)
        socket.emit('joinedRoom', roomName)
      }
    })

    socket.on('leaveRoom', roomName => {
      if (roomName) {
        socket.leave(roomName)
      }
    })

    socket.on('sendMessage', async payload => {
      try {
        const message = await saveMessage(payload)
        io.to(payload.roomName).emit('newMessage', message)
      } catch (error) {
        console.error('Socket sendMessage error:', error)
        socket.emit('socketError', { message: error.message || 'Unable to send message.' })
      }
    })

    socket.on('disconnect', reason => {
      console.log('Socket disconnected:', socket.id, reason)
    })
  })

  return io
}

module.exports = socketHandler
