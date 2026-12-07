const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const httpError = require('../utils/httpError');

async function create(userId, accountData) {
  return Account.create({ ...accountData, user: userId });
}

async function getAll(userId) {
  return Account.find({ user: userId }).sort({ createdAt: -1 });
}

async function getById(userId, accountId) {
  const account = await Account.findOne({ _id: accountId, user: userId });
  if (!account) {
    throw httpError(404, 'Cuenta no encontrada');
  }
  return account;
}

async function update(userId, accountId, accountData) {
  const account = await Account.findOneAndUpdate(
    { _id: accountId, user: userId },
    { $set: accountData },
    { new: true, runValidators: true }
  );

  if (!account) {
    throw httpError(404, 'Cuenta no encontrada');
  }
  return account;
}

async function remove(userId, accountId) {
  const account = await Account.findOne({ _id: accountId, user: userId }).select('_id');
  if (!account) {
    throw httpError(404, 'Cuenta no encontrada');
  }

  const transactionCount = await Transaction.countDocuments({
    account: accountId,
    user: userId,
  });
  if (transactionCount > 0) {
    throw httpError(409, 'No se puede eliminar una cuenta con movimientos asociados');
  }

  await Account.deleteOne({ _id: accountId, user: userId });
}

module.exports = { create, getAll, getById, update, remove };