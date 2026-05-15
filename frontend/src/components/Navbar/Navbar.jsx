import {Link, useNavigate} from 'react-router-dom'
import './Navbar.css'
import {logo, logoutIcon} from '../../assets'

const Navbar = () => {
  const navigate = useNavigate()

  const onClickLogout = () => {
    navigate('/')
  }

  return (
    <nav className="navbar">
      <h1 className="logo">
        <img src={logo} alt="Chat App Logo" />
      </h1>

 <div className="nav-links">
        <Link to="/dashboard" className="nav-link">
          Dashboard
        </Link>

        <button
          type="button"
          className="logout-button"
          onClick={onClickLogout}
        >
          <img src={logoutIcon} alt="Logout" />
        </button>
      </div>
    </nav>
  )
}

export default Navbar