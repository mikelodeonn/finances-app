const mongoose = require('mongoose');
const Account = require('../models/Account');
const SavingsGoal = require('../models/SavingsGoal');
const Transaction = require('../models/Transaction');
const { CATEGORIES } = require('../models/Transaction');
const httpError = require('../utils/httpError');

function movementBalanceEffect(type, amount) {
  return type === 'income' ? amount : -amount;
}

function validateTransactionRules(data) {
  if (data.type === 'saving' && !data.goal) {
    throw httpError(400, 'Una aportación saving requiere una meta');
  }
  if (data.type !== 'saving' && data.goal != null) {
    throw httpError(400, 'income y expense no pueden tener una meta');
  }
  if (!CATEGORIES[data.type] || !CATEGORIES[data.type].includes(data.category)) {
    throw httpError(400, 'La categoría no corresponde al tipo de movimiento');
  }
}

async function assertOwnedAccount(userId, accountId, session) {
  const account = await Account.findOne({ _id: accountId, user: userId })
    .select('_id')
    .session(session)
    .lean();
  if (!account) {
    throw httpError(404, 'Cuenta no encontrada');
  }
}

async function assertOwnedGoal(userId, goalId, session) {
  const goal = await SavingsGoal.findOne({ _id: goalId, user: userId })
    .select('_id')
    .session(session)
    .lean();
  if (!goal) {
    throw httpError(404, 'Meta de ahorro no encontrada');
  }
}

async function applyBalanceDelta(userId, accountId, delta, session) {
  const filter = { _id: accountId, user: userId };
  if (delta < 0) {
    filter.balance = { $gte: -delta };
  }

  if (delta !== 0) {
    const account = await Account.findOneAndUpdate(
      filter,
      { $inc: { balance: delta } },
      { new: true, session }
    );
    if (account) {
      return;
    }

    const existingAccount = await Account.findOne({
      _id: accountId,
      user: userId,
    }).select('_id').session(session).lean();
    if (!existingAccount) {
      throw httpError(404, 'Cuenta no encontrada');
    }
    throw httpError(409, 'Saldo insuficiente en la cuenta');
  }

  await assertOwnedAccount(userId, accountId, session);
}

async function runInTransaction(callback) {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(() => callback(session));
  } finally {
    await session.endSession();
  }
}

async function create(userId, transactionData) {
  validateTransactionRules(transactionData);
  let created;

  await runInTransaction(async (session) => {
    await assertOwnedAccount(userId, transactionData.account, session);
    if (transactionData.type === 'saving') {
      await assertOwnedGoal(userId, transactionData.goal, session);
    }

    await applyBalanceDelta(
      userId,
      transactionData.account,
      movementBalanceEffect(transactionData.type, transactionData.amount),
      session
    );

    const transaction = new Transaction({
      ...transactionData,
      goal: transactionData.goal || null,
      user: userId,
    });
    created = await transaction.save({ session });
  });

  return created;
}

async function getAll(userId, query) {
  const filter = { user: userId };
  if (query.type) filter.type = query.type;
  if (query.category) filter.category = query.category;
  if (query.account) filter.account = query.account;

  if (query.startDate || query.endDate) {
    filter.date = {};
    if (query.startDate) {
      filter.date.$gte = new Date(query.startDate);
    }
    if (query.endDate) {
      const endDate = new Date(query.endDate);
      endDate.setUTCHours(23, 59, 59, 999);
      filter.date.$lte = endDate;
    }
  }

  const skip = (query.page - 1) * query.limit;
  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .populate('account', 'name type')
      .populate('goal', 'name targetAmount')
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(query.limit),
    Transaction.countDocuments(filter),
  ]);

  return {
    transactions,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

async function getById(userId, transactionId) {
  const transaction = await Transaction.findOne({
    _id: transactionId,
    user: userId,
  })
    .populate('account', 'name type')
    .populate('goal', 'name targetAmount');

  if (!transaction) {
    throw httpError(404, 'Movimiento no encontrado');
  }
  return transaction;
}

async function update(userId, transactionId, updates) {
  let updated;

  await runInTransaction(async (session) => {
    const transaction = await Transaction.findOne({
      _id: transactionId,
      user: userId,
    }).session(session);
    if (!transaction) {
      throw httpError(404, 'Movimiento no encontrado');
    }

    const nextValues = { ...transaction.toObject(), ...updates };
    validateTransactionRules(nextValues);

    await assertOwnedAccount(userId, nextValues.account, session);
    if (nextValues.type === 'saving') {
      await assertOwnedGoal(userId, nextValues.goal, session);
    }

    const balanceDeltas = new Map();
    const addDelta = (accountId, delta) => {
      const key = accountId.toString();
      balanceDeltas.set(key, (balanceDeltas.get(key) || 0) + delta);
    };

    addDelta(
      transaction.account,
      -movementBalanceEffect(transaction.type, transaction.amount)
    );
    addDelta(
      nextValues.account,
      movementBalanceEffect(nextValues.type, nextValues.amount)
    );

    for (const [accountId, delta] of balanceDeltas) {
      await applyBalanceDelta(userId, accountId, delta, session);
    }

    transaction.set(updates);
    updated = await transaction.save({ session });
  });

  return Transaction.findById(updated._id)
    .populate('account', 'name type')
    .populate('goal', 'name targetAmount');
}

async function remove(userId, transactionId) {
  await runInTransaction(async (session) => {
    const transaction = await Transaction.findOne({
      _id: transactionId,
      user: userId,
    }).session(session);
    if (!transaction) {
      throw httpError(404, 'Movimiento no encontrado');
    }

    await applyBalanceDelta(
      userId,
      transaction.account,
      -movementBalanceEffect(transaction.type, transaction.amount),
      session
    );
    await Transaction.deleteOne({ _id: transactionId, user: userId }).session(session);
  });
}

module.exports = { create, getAll, getById, update, remove };