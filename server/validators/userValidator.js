const Joi = require('joi')

const registerUserSchema = Joi.object({
  name: Joi.string().trim().required(),

  email: Joi.string().email().lowercase().trim().required(),

  password: Joi.string().min(8).required(),
})

const loginUserSchema = Joi.object({
  email: Joi.string().email().lowercase().trim().required(),

  password: Joi.string().required(),
})

const updateUserRoleSchema = Joi.object({
  role: Joi.string().valid('customer', 'admin').required(),
})

const updateProfileSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80),

  email: Joi.string().email().lowercase().trim(),
}).min(1)

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().lowercase().trim().required(),
})

const resetPasswordSchema = Joi.object({
  token: Joi.string().hex().length(64).required(),

  newPassword: Joi.string().min(8).required(),
})

module.exports = {
  registerUserSchema,
  loginUserSchema,
  updateUserRoleSchema,
  updateProfileSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
}
