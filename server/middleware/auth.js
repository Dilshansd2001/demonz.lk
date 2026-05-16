import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export const protect = async (req, res, next) => {
  let token
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1]
  }
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' })
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'demonz_secret_2025')
    req.user = await User.findById(decoded.id)
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' })
    }
    next()
  } catch {
    return res.status(401).json({ message: 'Token invalid' })
  }
}

export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next()
  }
  return res.status(403).json({ message: 'Admin access required' })
}

export const optionalAuth = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'demonz_secret_2025')
      req.user = await User.findById(decoded.id)
    } catch {
      // silent fail
    }
  }
  next()
}
