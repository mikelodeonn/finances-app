const mongoose = require('mongoose');
const SavingsGoal = require('../models/SavingsGoal');
const Transaction = require('../models/Transaction');
const httpError = require('../utils/httpError');

async function addProgress(goals, userId) {
  if (goals.length === 0) {
    return [];
  }

  const contributions = await Transaction.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        goal: { $in: goals.map((goal) => goal._id) },
        type: 'saving',
      },
    },
    {
      $group: {
        _id: '$goal',
        savedAmount: { $sum: '$amount' },
      },
    },
  ]);
  const contributionsByGoal = new Map(
    contributions.map((item) => [item._id.toString(), item.savedAmount])
  );

  return goals.map((goal) => {
    const savedAmount = contributionsByGoal.get(goal._id.toString()) || 0;
    return {
      ...goal,
      savedAmount,
      progress: Math.min((savedAmount / goal.targetAmount) * 100, 100),
    };
  });
}

async function create(userId, goalData) {
  const goal = await SavingsGoal.create({ ...goalData, user: userId });
  return (await addProgress([goal.toObject()], userId))[0];
}

async function getAll(userId) {
  const goals = await SavingsGoal.find({ user: userId })
    .sort({ createdAt: -1 })
    .lean();
  return addProgress(goals, userId);
}

async function getById(userId, goalId) {
  const goal = await SavingsGoal.findOne({ _id: goalId, user: userId }).lean();
  if (!goal) {
    throw httpError(404, 'Meta de ahorro no encontrada');
  }

  const [goalWithProgress] = await addProgress([goal], userId);
  const contributions = await Transaction.find({
    user: userId,
    goal: goalId,
    type: 'saving',
  })
    .select('_id amount description date account createdAt')
    .populate('account', 'name type')
    .sort({ date: -1, createdAt: -1 })
    .lean();

  return { ...goalWithProgress, contributions };
}

async function update(userId, goalId, goalData) {
  const goal = await SavingsGoal.findOneAndUpdate(
    { _id: goalId, user: userId },
    { $set: goalData },
    { new: true, runValidators: true }
  ).lean();

  if (!goal) {
    throw httpError(404, 'Meta de ahorro no encontrada');
  }
  return (await addProgress([goal], userId))[0];
}

async function remove(userId, goalId) {
  const goal = await SavingsGoal.findOne({ _id: goalId, user: userId })
    .select('_id')
    .lean();
  if (!goal) {
    throw httpError(404, 'Meta de ahorro no encontrada');
  }

  const contributionCount = await Transaction.countDocuments({
    user: userId,
    goal: goalId,
    type: 'saving',
  });
  if (contributionCount > 0) {
    throw httpError(409, 'No se puede eliminar una meta con aportaciones asociadas');
  }

  await SavingsGoal.deleteOne({ _id: goalId, user: userId });
}

module.exports = { create, getAll, getById, update, remove };