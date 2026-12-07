const Joi = require('joi');
const { ACCOUNT_TYPES } = require('../models/Account');

const createAccountSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).required(),
  type: Joi.string().valid(...ACCOUNT_TYPES).required(),
  balance: Joi.number().min(0),
  description: Joi.string().trim().max(500).allow(''),
});

const updateAccountSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100),
  type: Joi.string().valid(...ACCOUNT_TYPES),
  balance: Joi.number().min(0),
  description: Joi.string().trim().max(500).allow(''),
}).min(1);

module.exports = { createAccountSchema, updateAccountSchema };