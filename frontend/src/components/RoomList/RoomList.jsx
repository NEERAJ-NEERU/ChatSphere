import './RoomList.css'

const RoomList = () => {
  const rooms = ['General', 'Developers', 'React Help', 'Friends']

  return (
    <div className="roomlist-container">
      <h3>Chat Rooms</h3>
      <ul>
        {rooms.map(room => (
          <li key={room} className="room-item">
            {room}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default RoomList