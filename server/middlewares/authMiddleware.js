const jwt = require('jsonwebtoken')
const User = require('../models/User')
const asyncHandler = require('./asyncHandler')

const authenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required',
    })
  }

  const token = authHeader.split(' ')[1]

  let decoded

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET)
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    })
  }

  const user = await User.findById(decoded.userId)

  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    })
  }

  const tokenVersion = decoded.tokenVersion ?? 0

  if (tokenVersion !== user.tokenVersion) {
    return res.status(401).json({
      success: false,
      message: 'Your password has changed. Please log in again.',
    })
  }

  req.user = decoded

  next()
})

module.exports = authenticate
