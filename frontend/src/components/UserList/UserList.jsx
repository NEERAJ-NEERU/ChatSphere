import './UserList.css'

const UserList = () => {
  const users = [
    {id: 1, name: 'Rahul', status: 'online'},
    {id: 2, name: 'Priya', status: 'online'},
    {id: 3, name: 'Kiran', status: 'offline'},
    {id: 4, name: 'Neha', status: 'online'},
  ]

  return (
    <div className="userlist-container">
      <h3 className="userlist-heading">Online Users</h3>
      <ul className="users-list">
        {users.map(user => (
          <li key={user.id} className="user-item">
            <span
              className={
                user.status === 'online'
                  ? 'status-dot online'
                  : 'status-dot offline'
              }
            ></span>
            <span className="user-name">{user.name}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default UserList