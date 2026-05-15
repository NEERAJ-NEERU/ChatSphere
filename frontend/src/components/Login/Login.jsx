import {useContext, useState} from 'react'
import {Link, useNavigate} from 'react-router-dom'
import api from '../../services/api'
import {AuthContext} from '../../context/AuthContext'
import './Login.css'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const {loginUser} = useContext(AuthContext)

  const onSubmitForm = async event => {
    event.preventDefault()
    setError('')

    try {
      const response = await api.post('/auth/login', {
        email,
        password,
      })

      loginUser(response.data)
      navigate('/dashboard')
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Login failed. Please check your credentials.')
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Login</h1>

        <form className="auth-form" onSubmit={onSubmitForm}>
          <label className="auth-label" htmlFor="loginEmail">
            Email
          </label>
          <input
            id="loginEmail"
            type="email"
            className="auth-input"
            placeholder="Enter email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />

          <label className="auth-label" htmlFor="loginPassword">
            Password
          </label>
          <input
            id="loginPassword"
            type="password"
            className="auth-input"
            placeholder="Enter password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />

          <button type="submit" className="auth-button">
            Login
          </button>

          {error && <p className="auth-error">{error}</p>}
        </form>

        <p className="auth-text">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  )
}

export default Login