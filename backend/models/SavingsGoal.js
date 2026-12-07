const mongoose = require('mongoose');

const GOAL_STATUS = ['active', 'completed', 'cancelled'];
const DEFAULT_GOAL_IMAGE = 'https://res.cloudinary.com/TU_CLOUD_NAME/image/upload/goal-default.png'; // reemplazar

const savingsGoalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    image: { type: String, default: DEFAULT_GOAL_IMAGE },
    targetAmount: {
      type: Number,
      required: true,
      validate: { validator: (v) => v > 0, message: 'targetAmount debe ser mayor que cero' },
    },
    deadline: { type: Date, required: true },
    status: { type: String, enum: GOAL_STATUS, default: 'active' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SavingsGoal', savingsGoalSchema);
module.exports.GOAL_STATUS = GOAL_STATUS;
module.exports.DEFAULT_GOAL_IMAGE = DEFAULT_GOAL_IMAGE;