import {useState} from 'react'
import './MessageInput.css'

const MessageInput = () => {
  const [message, setMessage] = useState('')

  const onChangeMessage = event => {
    setMessage(event.target.value)
  }

  const onSendMessage = () => {
    if (message.trim() === '') {
      return
    }

    console.log(message)
    setMessage('')
  }

  return (
    <div className="message-input-container">
      <input
        type="text"
        className="message-input"
        placeholder="Type your message..."
        value={message}
        onChange={onChangeMessage}
      />
      <button
        type="button"
        className="send-button"
        onClick={onSendMessage}
      >
        Send
      </button>
    </div>
  )
}

export default MessageInput