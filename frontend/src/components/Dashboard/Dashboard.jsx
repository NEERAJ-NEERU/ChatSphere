import {useContext, useEffect, useState} from 'react'
import ChatWindow from '../ChatWindow/ChatWindow'
import {AuthContext} from '../../context/AuthContext'
import api from '../../services/api'
import './Dashboard.css'

const Dashboard = () => {
  const [rooms, setRooms] = useState([])
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [users, setUsers] = useState([])
  const {user} = useContext(AuthContext)

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await api.get('/rooms')
        setRooms(response.data.rooms || [])
        setSelectedRoom(response.data.rooms?.[0] || null)
      } catch (error) {
        console.error('Unable to load rooms:', error)
      }
    }

    fetchRooms()
  }, [])

  useEffect(() => {
    if (!user) {
      return
    }

    setUsers([user.username, 'Rahul', 'Priya', 'Kiran', 'Neeraja'])
  }, [user])

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <h2 className="sidebar-heading">Chat Rooms</h2>
        <ul className="room-list">
          {rooms.map(room => (
            <li
              key={room.id}
              className={`room-item ${selectedRoom?.id === room.id ? 'active' : ''}`}
              onClick={() => setSelectedRoom(room)}
            >
              {room.name}
            </li>
          ))}
        </ul>

        <h2 className="sidebar-heading">Online Users</h2>
        <ul className="user-list">
          {users.map(userName => (
            <li key={userName} className="user-item">
              <span className="online-dot"></span>
              {userName}
            </li>
          ))}
        </ul>
      </div>

      <ChatWindow room={selectedRoom} />
    </div>
  )
}

export default Dashboard