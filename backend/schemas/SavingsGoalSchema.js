const Joi = require('joi');
const { GOAL_STATUS } = require('../models/SavingsGoal');

const createSavingsGoalSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).required(),
  description: Joi.string().trim().max(1000).allow(''),
  image: Joi.string().trim().uri({ scheme: ['http', 'https'] }).allow('', null),
  targetAmount: Joi.number().positive().required(),
  deadline: Joi.date().iso().required(),
  status: Joi.string().valid(...GOAL_STATUS),
});

const updateSavingsGoalSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100),
  description: Joi.string().trim().max(1000).allow(''),
  image: Joi.string().trim().uri({ scheme: ['http', 'https'] }).allow('', null),
  targetAmount: Joi.number().positive(),
  deadline: Joi.date().iso(),
  status: Joi.string().valid(...GOAL_STATUS),
}).min(1);

module.exports = { createSavingsGoalSchema, updateSavingsGoalSchema };