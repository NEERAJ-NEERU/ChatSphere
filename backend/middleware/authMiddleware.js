const jwt = require('jsonwebtoken')

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null

  if (!token) {
    return res.status(401).json({ message: 'Missing authorization token.' })
  }

  try {
    const secret = process.env.JWT_SECRET || 'supersecretkey'
    const decoded = jwt.verify(token, secret)
    req.user = {
      id: decoded.id,
      username: decoded.username,
      email: decoded.email,
      avatarUrl: decoded.avatarUrl || '',
    }
    next()
  } catch (error) {
    console.error('Auth middleware error:', error)
    res.status(401).json({ message: 'Invalid or expired token.' })
  }
}

module.exports = authMiddleware
