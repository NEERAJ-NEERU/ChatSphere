const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { get, run } = require('../config/db')

const createToken = user => {
  const secret = process.env.JWT_SECRET || 'supersecretkey'
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      email: user.email,
    },
    secret,
    { expiresIn: '7d' },
  )
}

const register = async (req, res) => {
  const { username, email, password } = req.body

  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Username, email and password are required.' })
  }

  try {
    const existingUser = await get(
      'SELECT * FROM users WHERE email = ? OR username = ?',
      [email, username],
    )

    if (existingUser) {
      return res.status(409).json({ message: 'User already exists.' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const result = await run(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, hashedPassword],
    )

    const user = {
      id: result.lastID,
      username,
      email,
    }
    const token = createToken(user)

    res.status(201).json({ user, token })
  } catch (error) {
    console.error('Register error:', error)
    res.status(500).json({ message: 'Unable to register user.' })
  }
}

const login = async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' })
  }

  try {
    const user = await get('SELECT * FROM users WHERE email = ?', [email])

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' })
    }

    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials.' })
    }

    const token = createToken(user)

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
      token,
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ message: 'Unable to log in.' })
  }
}

const getProfile = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized.' })
  }

  res.json({ user: req.user })
}

module.exports = {
  register,
  login,
  getProfile,
}
