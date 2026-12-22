const { rateLimit } = require('express-rate-limit')

const createPasswordResetLimiter = (max) => {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: max,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many requests. Please try again later.',
    },
  })
}

const forgotPasswordLimiter = createPasswordResetLimiter(5)

const resetPasswordLimiter = createPasswordResetLimiter(10)

module.exports = {
  forgotPasswordLimiter,
  resetPasswordLimiter,
}
