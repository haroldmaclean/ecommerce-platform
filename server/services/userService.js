const bcrypt = require('bcryptjs')

const jwt = require('jsonwebtoken')

const AppError = require('../utils/AppError')

const User = require('../models/User')

const crypto = require('crypto')

const { sendPasswordResetEmail } = require('./emailService')

const createUser = async (userData) => {
  const existingUser = await User.findOne({
    email: userData.email,
  })

  if (existingUser) {
    throw new AppError('An account with this email already exists', 409)
  }

  const hashedPassword = await bcrypt.hash(userData.password, 10)

  /*const user = await User.create({
    ...userData,
    password: hashedPassword,
  })
  */

  const user = await User.create({
    name: userData.name,
    email: userData.email,
    password: hashedPassword,
  })

  return user
}

const loginUser = async (email, password) => {
  const user = await User.findOne({ email })

  if (!user) {
    throw new AppError('Invalid email or password', 401)
  }

  const passwordMatches = await bcrypt.compare(password, user.password)

  if (!passwordMatches) {
    throw new AppError('Invalid email or password', 401)
  }

  const token = jwt.sign(
    {
      userId: user._id,
      role: user.role,
      tokenVersion: user.tokenVersion,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '1d',
    },
  )

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  }
}

const updateUserRole = async (userId, role) => {
  const user = await User.findById(userId)

  if (!user) {
    throw new AppError('User not found', 404)
  }

  user.role = role

  await user.save()

  return user
}

const getUserProfile = async (userId) => {
  const user = await User.findById(userId).select(
    'name email role createdAt updatedAt',
  )

  if (!user) {
    throw new AppError('User not found', 404)
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

const updateUserProfile = async (userId, profileData) => {
  const user = await User.findById(userId)

  if (!user) {
    throw new AppError('User not found', 404)
  }

  if (profileData.name !== undefined) {
    user.name = profileData.name.trim()
  }

  if (profileData.email !== undefined) {
    const normalizedEmail = profileData.email.trim().toLowerCase()

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: userId },
    })

    if (existingUser) {
      throw new AppError('Email address is already in use', 409)
    }

    user.email = normalizedEmail
  }

  await user.save()

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

const requestPasswordReset = async (email) => {
  if (!process.env.CLIENT_URL) {
    throw new Error('CLIENT_URL is not configured')
  }

  const user = await User.findOne({ email })

  if (!user) {
    return
  }

  const resetToken = crypto.randomBytes(32).toString('hex')

  const tokenHash = crypto.createHash('sha256').update(resetToken).digest('hex')

  const resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000)

  const url = new URL('/reset-password', process.env.CLIENT_URL)

  url.searchParams.set('token', resetToken)

  const resetUrl = url.toString()

  await User.findByIdAndUpdate(user._id, {
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpires,
  })

  try {
    await sendPasswordResetEmail(user.email, resetUrl)
  } catch (error) {
    await User.updateOne(
      {
        _id: user._id,
        resetPasswordTokenHash: tokenHash,
      },
      {
        $unset: {
          resetPasswordTokenHash: 1,
          resetPasswordExpires: 1,
        },
      },
    )

    console.error('Password reset email delivery failed:', error.message)
  }
}

const resetPassword = async (token, newPassword) => {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex')

  const hashedPassword = await bcrypt.hash(newPassword, 10)

  const user = await User.findOneAndUpdate(
    {
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    },
    {
      $set: {
        password: hashedPassword,
      },
      $inc: {
        tokenVersion: 1,
      },
      $unset: {
        resetPasswordTokenHash: 1,
        resetPasswordExpires: 1,
      },
    },
    {
      returnDocument: 'after',
      runValidators: true,
    },
  )

  if (!user) {
    throw new AppError('Invalid or expired password reset link', 400)
  }
}

module.exports = {
  createUser,
  loginUser,
  updateUserRole,
  getUserProfile,
  updateUserProfile,
  requestPasswordReset,
  resetPassword,
}
