const mongoose = require('mongoose');

const CATEGORIES = {
  expense: ['alimentación', 'transporte', 'vivienda', 'salud', 'educación', 'entretenimiento', 'otros'],
  income: ['salario', 'otros'],
  saving: ['ahorro'],
};

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    goal: { type: mongoose.Schema.Types.ObjectId, ref: 'SavingsGoal', default: null },
    type: { type: String, enum: ['income', 'expense', 'saving'], required: true },
    amount: {
      type: Number,
      required: true,
      validate: { validator: (v) => v > 0, message: 'amount debe ser positivo' },
    },
    category: { type: String, required: true },
    description: { type: String, trim: true, default: '' },
    date: { type: Date, required: true },
  },
  { timestamps: true }
);

transactionSchema.index({ user: 1, date: -1 });
transactionSchema.index({ goal: 1 });

transactionSchema.pre('validate', function (next) {
  if (this.type === 'saving' && !this.goal) {
    return next(new Error('Una aportación (saving) requiere una meta'));
  }
  if (this.type !== 'saving' && this.goal) {
    return next(new Error('income y expense no pueden tener meta'));
  }
  if (this.type && !CATEGORIES[this.type].includes(this.category)) {
    return next(new Error(`Categoría no válida para ${this.type}`));
  }
  next();
});

module.exports = mongoose.model('Transaction', transactionSchema);
module.exports.CATEGORIES = CATEGORIES;