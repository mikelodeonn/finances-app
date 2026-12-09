const Joi = require('joi');
const { CATEGORIES } = require('../models/Transaction');

const TRANSACTION_TYPES = Object.keys(CATEGORIES);
const ALL_CATEGORIES = [...new Set(Object.values(CATEGORIES).flat())];
const objectId = Joi.string().hex().length(24);

function validateTransactionRules(value, helpers) {
  if (value.type === 'saving' && !value.goal) {
    return helpers.error('transaction.goalRequired');
  }
  if (value.type !== 'saving' && value.goal != null) {
    return helpers.error('transaction.goalForbidden');
  }
  if (!CATEGORIES[value.type].includes(value.category)) {
    return helpers.error('transaction.category');
  }
  return value;
}

const createTransactionSchema = Joi.object({
  account: objectId.required(),
  goal: objectId.allow(null),
  type: Joi.string().valid(...TRANSACTION_TYPES).required(),
  amount: Joi.number().positive().required(),
  category: Joi.string().valid(...ALL_CATEGORIES).required(),
  description: Joi.string().trim().max(500).allow(''),
  date: Joi.date().iso().required(),
}).custom(validateTransactionRules).messages({
  'transaction.goalRequired': 'Una aportación saving requiere una meta',
  'transaction.goalForbidden': 'income y expense no pueden tener una meta',
  'transaction.category': 'La categoría no corresponde al tipo de movimiento',
});

const updateTransactionSchema = Joi.object({
  account: objectId,
  goal: objectId.allow(null),
  type: Joi.string().valid(...TRANSACTION_TYPES),
  amount: Joi.number().positive(),
  category: Joi.string().valid(...ALL_CATEGORIES),
  description: Joi.string().trim().max(500).allow(''),
  date: Joi.date().iso(),
}).min(1);

const listTransactionsSchema = Joi.object({
  account: Joi.string().hex().length(24),
  type: Joi.string().valid(...TRANSACTION_TYPES),
  category: Joi.string().valid(...ALL_CATEGORIES),
  startDate: Joi.string().isoDate(),
  endDate: Joi.string().isoDate(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
}).custom((value, helpers) => {
  if (
    value.type &&
    value.category &&
    !CATEGORIES[value.type].includes(value.category)
  ) {
    return helpers.error('transaction.category');
  }
  if (
    value.startDate &&
    value.endDate &&
    new Date(value.endDate) < new Date(value.startDate)
  ) {
    return helpers.error('transaction.dateRange');
  }
  return value;
}).messages({
  'transaction.category': 'La categoría no corresponde al tipo de movimiento',
  'transaction.dateRange': 'endDate debe ser igual o posterior a startDate',
});

module.exports = {
  createTransactionSchema,
  updateTransactionSchema,
  listTransactionsSchema,
};