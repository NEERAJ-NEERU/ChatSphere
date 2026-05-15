import {createContext, useEffect, useState} from 'react'

export const AuthContext = createContext()

const getStoredAuth = () => {
  const storedUser = localStorage.getItem('chatSphereUser')
  const storedToken = localStorage.getItem('chatSphereToken')

  return {
    user: storedUser ? JSON.parse(storedUser) : null,
    token: storedToken || '',
  }
}

const AuthProvider = ({children}) => {
  const [user, setUser] = useState(getStoredAuth().user)
  const [token, setToken] = useState(getStoredAuth().token)

  useEffect(() => {
    if (user) {
      localStorage.setItem('chatSphereUser', JSON.stringify(user))
    } else {
      localStorage.removeItem('chatSphereUser')
    }
  }, [user])

  useEffect(() => {
    if (token) {
      localStorage.setItem('chatSphereToken', token)
    } else {
      localStorage.removeItem('chatSphereToken')
    }
  }, [token])

  const loginUser = authData => {
    setUser(authData.user)
    setToken(authData.token)
  }

  const logoutUser = () => {
    setUser(null)
    setToken('')
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        loginUser,
        logoutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider