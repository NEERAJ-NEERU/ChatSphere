import {useContext} from 'react'
import PropTypes from 'prop-types'
import {Navigate} from 'react-router-dom'
import {AuthContext} from '../../context/AuthContext'

const ProtectedRoute = ({children}) => {
  const {isAuthenticated, isLoading} = useContext(AuthContext)

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
}

export default ProtectedRoute