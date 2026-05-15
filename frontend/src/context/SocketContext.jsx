import {createContext} from 'react'
import {io} from 'socket.io-client'

export const SocketContext = createContext()

const socket = io('http://localhost:5000', {
  transports: ['websocket', 'polling'],
  auth: {
    token: localStorage.getItem('chatSphereToken') || '',
  },
})

const SocketProvider = ({children}) => {
  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  )
}

export default SocketProvider