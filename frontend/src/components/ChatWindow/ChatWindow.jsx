import {useContext, useEffect, useRef, useState} from 'react'
import './ChatWindow.css'
import {SocketContext} from '../../context/SocketContext'
import {AuthContext} from '../../context/AuthContext'
import api from '../../services/api'

const ChatWindow = ({room}) => {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [typingUsers, setTypingUsers] = useState([])
  const socket = useContext(SocketContext)
  const {user} = useContext(AuthContext)
  const typingTimeoutRef = useRef(null)

  useEffect(() => {
    if (!room) {
      setMessages([])
      return
    }

    const fetchMessages = async () => {
      setLoading(true)

      try {
        const response = await api.get(`/rooms/${room.id}/messages`)
        setMessages(response.data.messages || [])
      } catch (error) {
        console.error('Unable to load messages:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMessages()
    if (socket && room.name) {
      socket.emit('joinRoom', room.name)
    }

    return () => {
      if (socket && room?.name && user) {
        socket.emit('typing', {
          roomName: room.name,
          username: user.username,
          isTyping: false,
        })
        socket.emit('leaveRoom', room.name)
      }
    }
  }, [room, socket, user])

  useEffect(() => {
    if (!socket) {
      return
    }

    const handleNewMessage = newMessage => {
      setMessages(prevMessages => [...prevMessages, newMessage])
    }

    socket.on('newMessage', handleNewMessage)

    return () => {
      socket.off('newMessage', handleNewMessage)
    }
  }, [socket])

  useEffect(() => {
    if (!socket) {
      return
    }

    const handleTyping = payload => {
      if (!payload || !payload.usernames) {
        setTypingUsers([])
        return
      }

      setTypingUsers(payload.usernames)
    }

    socket.on('typing', handleTyping)

    return () => {
      socket.off('typing', handleTyping)
    }
  }, [socket])

  const sendTypingStatus = nextMessage => {
    if (!room || !socket || !user) {
      return
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    socket.emit('typing', {
      roomName: room.name,
      username: user.username,
      isTyping: Boolean(nextMessage.trim()),
    })

    if (nextMessage.trim()) {
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('typing', {
          roomName: room.name,
          username: user.username,
          isTyping: false,
        })
      }, 1500)
    }
  }

  const handleMessageChange = e => {
    const nextValue = e.target.value
    setMessage(nextValue)
    sendTypingStatus(nextValue)
  }

  const sendMessage = () => {
    if (!message.trim() || !room || !user) {
      return
    }

    socket.emit('sendMessage', {
      roomName: room.name,
      username: user.username,
      content: message,
    })

    socket.emit('typing', {
      roomName: room.name,
      username: user.username,
      isTyping: false,
    })

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
      typingTimeoutRef.current = null
    }

    setMessage('')
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <h2>{room?.name || 'Select a room'}</h2>
      </div>

      <div className="messages-container">
        {loading ? (
          <p className="loading-text">Loading messages...</p>
        ) : (
          messages.map(message => (
            <div
              key={message.id}
              className={message.username === user?.username ? 'my-message' : 'other-message'}
            >
              <p className="sender">{message.username}</p>
              <p>{message.content}</p>
            </div>
          ))
        )}
      </div>

      {typingUsers.length > 0 && (
        <div className="typing-indicator">
          {typingUsers.join(', ')} {typingUsers.length > 1 ? 'are' : 'is'} typing...
        </div>
      )}

      <div className="message-input-container">
        <input
          type="text"
          placeholder="Type a message..."
          className="message-input"
          value={message}
          onChange={handleMessageChange}
          disabled={!room}
        />
        <button className="send-button" onClick={sendMessage} disabled={!room || !message.trim()}>
          Send
        </button>
      </div>
    </div>
  )
}

export default ChatWindow