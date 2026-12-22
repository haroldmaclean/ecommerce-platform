const {
  createUser,
  loginUser,
  updateUserRole,
  getUserProfile,
  updateUserProfile,
  requestPasswordReset,
  resetPassword,
} = require('../services/userService')
const asyncHandler = require('../middlewares/asyncHandler')

const registerUser = asyncHandler(async (req, res) => {
  const user = await createUser(req.body)

  res.status(201).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  })
})

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  const result = await loginUser(email, password)

  res.json({
    success: true,
    ...result,
  })
})

const getProfile = asyncHandler(async (req, res) => {
  const user = await getUserProfile(req.user.userId)

  res.json({
    success: true,
    user,
  })
})

const updateProfile = asyncHandler(async (req, res) => {
  const user = await updateUserProfile(req.user.userId, req.body)

  res.json({
    success: true,
    user,
  })
})

const changeUserRole = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { role } = req.body

  const user = await updateUserRole(id, role)

  res.json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  })
})

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body

  await requestPasswordReset(email)

  res.json({
    success: true,
    message:
      'If an account with that email exists, you will receive a password reset link shortly.',
  })
})

const resetPasswordController = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body

  await resetPassword(token, newPassword)

  res.json({
    success: true,
    message: 'Your password has been reset successfully. Please log in.',
  })
})

module.exports = {
  registerUser,
  login,
  getProfile,
  updateProfile,
  changeUserRole,
  forgotPassword,
  resetPasswordController,
}
