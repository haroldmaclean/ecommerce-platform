const express = require('express')

// 1. Import all controllers (including getProfile)
const {
  registerUser,
  login,
  getProfile,
  updateProfile,
  changeUserRole,
  forgotPassword,
  resetPasswordController,
} = require('../controllers/userController')

// 2. Import Validation Middleware & Schemas
const validate = require('../middlewares/validationMiddleware')
const {
  registerUserSchema,
  loginUserSchema,
  updateUserRoleSchema,
  updateProfileSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} = require('../validators/userValidator')

const {
  forgotPasswordLimiter,
  resetPasswordLimiter,
} = require('../middlewares/passwordResetRateLimit')

// 3. Import Auth & Authorization Middlewares
const authenticate = require('../middlewares/authMiddleware')
const authorize = require('../middlewares/authorizationMiddleware')

const router = express.Router()

// Protected Route (Requires valid Bearer Token in Authorization Header)
router.get('/profile', authenticate, getProfile)

router.patch(
  '/profile',
  authenticate,
  validate(updateProfileSchema),
  updateProfile,
)

// Admin Protected Route: Change User Role
router.patch(
  '/:id/role',
  authenticate,
  authorize('admin'),
  validate(updateUserRoleSchema),
  changeUserRole,
)

// Public Routes
router.post('/register', validate(registerUserSchema), registerUser)

router.post('/login', validate(loginUserSchema), login)

router.post(
  '/forgot-password',
  forgotPasswordLimiter,
  validate(forgotPasswordSchema),
  forgotPassword,
)

router.post(
  '/reset-password',
  resetPasswordLimiter,
  validate(resetPasswordSchema),
  resetPasswordController,
)

module.exports = router
