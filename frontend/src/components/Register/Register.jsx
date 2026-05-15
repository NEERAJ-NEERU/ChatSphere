import {useContext, useState} from 'react'
import {Link, useNavigate} from 'react-router-dom'
import {FaUserPlus} from 'react-icons/fa'
import api from '../../services/api'
import {AuthContext} from '../../context/AuthContext'
import authImage from '../../assets/app-logo.png'
import './Register.css'

const Register = () => {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const {loginUser} = useContext(AuthContext)

  const onSubmitForm = async event => {
    event.preventDefault()
    setError('')

    try {
      const response = await api.post('/auth/register', {
        username,
        email,
        password,
      })

      loginUser(response.data)
      navigate('/dashboard')
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Registration failed. Please try again.')
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <img src={authImage} alt="ChatSphere logo" className="auth-image" />
          <h1 className="auth-title">
            <FaUserPlus className="auth-icon" />
            Register
          </h1>
        </div>

        <form className="auth-form" onSubmit={onSubmitForm}>
          <label className="auth-label" htmlFor="username">
            Username
          </label>
          <input
            id="username"
            type="text"
            className="auth-input"
            placeholder="Enter username"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />

          <label className="auth-label" htmlFor="registerEmail">
            Email
          </label>
          <input
            id="registerEmail"
            type="email"
            className="auth-input"
            placeholder="Enter email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />

          <label className="auth-label" htmlFor="registerPassword">
            Password
          </label>
          <input
            id="registerPassword"
            type="password"
            className="auth-input"
            placeholder="Enter password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />

          <button type="submit" className="auth-button">
            Register
          </button>

          {error && <p className="auth-error">{error}</p>}
        </form>

        <p className="auth-text">
          Already have an account? <Link to="/">Login</Link>
        </p>
      </div>
    </div>
  )
}

export default Register