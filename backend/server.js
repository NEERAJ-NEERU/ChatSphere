const http = require('http')
const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')

const authRoutes = require('./routes/authRoutes')
const roomRoutes = require('./routes/roomRoutes')
const messageRoutes = require('./routes/messageRoutes')
const socketHandler = require('./sockets/socketHandler')
const { initDb } = require('./config/db')

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/rooms', roomRoutes)
app.use('/api/messages', messageRoutes)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() })
})

const port = process.env.PORT || 5000

const server = http.createServer(app)

initDb()
  .then(() => {
    socketHandler(server)

    server.listen(port, () => {
      console.log(`Backend server running on http://localhost:${port}`)
    })
  })
  .catch(error => {
    console.error('Failed to initialize database:', error)
    process.exit(1)
  })
