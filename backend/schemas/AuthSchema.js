const Joi = require('joi');

const passwordSchema = Joi.string()
  .min(8)
  .max(72)
  .custom((value, helpers) => {
    if (Buffer.byteLength(value, 'utf8') > 72) {
      return helpers.error('string.maxBytes');
    }
    return value;
  })
  .messages({
    'string.maxBytes': 'La contraseña no puede superar 72 bytes',
  });

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required(),
  email: Joi.string().trim().email().lowercase().max(254).required(),
  password: passwordSchema.required(),
});

const loginSchema = Joi.object({
  email: Joi.string().trim().email().lowercase().max(254).required(),
  password: passwordSchema.required(),
});
const forgotPasswordSchema = Joi.object({
  email: Joi.string().trim().email().lowercase().max(254).required(),
})

const resetPasswordSchema = Joi.object({
  email: Joi.string().trim().email().lowercase().max(254).required(),
  code: Joi.string().pattern(/^\d{6}$/).required(),
  password: passwordSchema.required(),
})

module.exports = { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema };