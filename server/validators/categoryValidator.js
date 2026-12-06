const Joi = require('joi')

const categorySchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required(),

  description: Joi.string().trim().max(200).allow(''),

  imageUrl: Joi.string().uri().allow(''),
})

module.exports = categorySchema
