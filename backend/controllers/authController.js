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
      avatarUrl: user.avatarUrl || '',
    },
    secret,
    { expiresIn: '7d' },
  )
}

const register = async (req, res) => {
  const { username, email, password, avatarUrl = '' } = req.body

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
      'INSERT INTO users (username, email, password, avatarUrl) VALUES (?, ?, ?, ?)',
      [username, email, hashedPassword, avatarUrl],
    )

    const user = {
      id: result.lastID,
      username,
      email,
      avatarUrl,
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
        avatarUrl: user.avatarUrl || '',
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

  try {
    const user = await get(
      'SELECT id, username, email, avatarUrl FROM users WHERE id = ?',
      [req.user.id],
    )

    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }

    res.json({ user })
  } catch (error) {
    console.error('Get profile error:', error)
    res.status(500).json({ message: 'Unable to load profile.' })
  }
}

const updateProfile = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized.' })
  }

  const { username, email, avatarUrl = '' } = req.body

  if (!username || !email) {
    return res.status(400).json({ message: 'Username and email are required.' })
  }

  try {
    const existingUser = await get(
      'SELECT * FROM users WHERE (email = ? OR username = ?) AND id != ?',
      [email, username, req.user.id],
    )

    if (existingUser) {
      return res.status(409).json({ message: 'Username or email already in use.' })
    }

    await run(
      'UPDATE users SET username = ?, email = ?, avatarUrl = ? WHERE id = ?',
      [username, email, avatarUrl, req.user.id],
    )

    const updatedUser = await get(
      'SELECT id, username, email, avatarUrl FROM users WHERE id = ?',
      [req.user.id],
    )

    const token = createToken(updatedUser)

    res.json({ user: updatedUser, token })
  } catch (error) {
    console.error('Update profile error:', error)
    res.status(500).json({ message: 'Unable to update profile.' })
  }
}

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
}
