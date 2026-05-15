import {useContext, useEffect, useState} from 'react'
import ChatWindow from '../ChatWindow/ChatWindow'
import {AuthContext} from '../../context/AuthContext'
import {SocketContext} from '../../context/SocketContext'
import api from '../../services/api'
import {defaultAvatar} from '../../assets'
import './Dashboard.css'

const Dashboard = () => {
  const [rooms, setRooms] = useState([])
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [users, setUsers] = useState([])
  const [onlineUsers, setOnlineUsers] = useState([])
  const [profile, setProfile] = useState({ username: '', email: '', avatarUrl: '' })
  const [profileStatus, setProfileStatus] = useState('')
  const {user, loginUser} = useContext(AuthContext)
  const socket = useContext(SocketContext)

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
    setProfile({
      username: user.username || '',
      email: user.email || '',
      avatarUrl: user.avatarUrl || '',
    })
  }, [user])

  useEffect(() => {
    if (!socket || !user) {
      return
    }

    socket.emit('setUsername', user.username)

    const handleOnlineUsers = onlineList => {
      setOnlineUsers(onlineList || [])
    }

    socket.on('onlineUsers', handleOnlineUsers)

    return () => {
      socket.off('onlineUsers', handleOnlineUsers)
    }
  }, [socket, user])

  const usersWithStatus = users.map(userName => ({
    name: userName,
    status: onlineUsers.includes(userName) ? 'online' : 'offline',
  }))

  const handleProfileChange = event => {
    const {name, value} = event.target
    setProfile(prev => ({
      ...prev,
      [name]: value,
    }))
    setProfileStatus('')
  }

  const saveProfile = async () => {
    if (!profile.username.trim() || !profile.email.trim()) {
      setProfileStatus('Username and email are required.')
      return
    }

    try {
      const response = await api.put('/auth/me', profile)
      const {user: updatedUser, token} = response.data

      loginUser({user: updatedUser, token})
      setProfileStatus('Profile updated successfully.')
    } catch (error) {
      console.error('Unable to update profile:', error)
      const message = error.response?.data?.message || 'Failed to update profile.'
      setProfileStatus(message)
    }
  }

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <div className="profile-card">
          <img
            className="profile-avatar"
            src={profile.avatarUrl || defaultAvatar}
            alt="Profile"
          />

          <div className="profile-fields">
            <label className="profile-label">
              Display name
              <input
                className="profile-input"
                type="text"
                name="username"
                value={profile.username}
                onChange={handleProfileChange}
                placeholder="Your name"
              />
            </label>
            <label className="profile-label">
              Email
              <input
                className="profile-input"
                type="email"
                name="email"
                value={profile.email}
                onChange={handleProfileChange}
                placeholder="you@example.com"
              />
            </label>
            <label className="profile-label">
              Profile image URL
              <input
                className="profile-input"
                type="text"
                name="avatarUrl"
                value={profile.avatarUrl}
                onChange={handleProfileChange}
                placeholder="https://..."
              />
            </label>
            <button className="profile-save-button" type="button" onClick={saveProfile}>
              Save profile
            </button>
            {profileStatus && <p className="profile-status">{profileStatus}</p>}
          </div>
        </div>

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

        <h2 className="sidebar-heading">Users</h2>
        <ul className="user-list">
          {usersWithStatus.map(({name, status}) => (
            <li key={name} className="user-item">
              <span className={`status-dot ${status}`}></span>
              {name} {status === 'offline' ? '(offline)' : ''}
            </li>
          ))}
        </ul>
      </div>

      <ChatWindow room={selectedRoom} />
    </div>
  )
}

export default Dashboard