const mongoose = require('mongoose');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');

function getCurrentMonthRange() {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  return { start, end };
}

async function getSummary(userId) {
  const { start, end } = getCurrentMonthRange();
  const objectUserId = new mongoose.Types.ObjectId(userId);

  const [accounts, monthlyTotals, recentTransactions] = await Promise.all([
    Account.find({ user: userId }).select('balance').lean(),
    Transaction.aggregate([
      {
        $match: {
          user: objectUserId,
          type: { $in: ['income', 'expense'] },
          date: { $gte: start, $lt: end },
        },
      },
      {
        $group: {
          _id: '$type',
          amount: { $sum: '$amount' },
        },
      },
    ]),
    Transaction.find({ user: userId })
      .populate('account', 'name type')
      .populate('goal', 'name')
      .sort({ date: -1, createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const totalsByType = new Map(
    monthlyTotals.map((item) => [item._id, item.amount])
  );

  return {
    totalBalance: accounts.reduce(
      (total, account) => total + (Number(account.balance) || 0),
      0
    ),
    accountCount: accounts.length,
    monthlyIncome: totalsByType.get('income') || 0,
    monthlyExpenses: totalsByType.get('expense') || 0,
    recentTransactions,
  };
}

async function getIncomeExpenses(userId) {
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth();
  const start = new Date(Date.UTC(currentYear, currentMonth - 5, 1));
  const end = new Date(Date.UTC(currentYear, currentMonth + 1, 1));

  const totals = await Transaction.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        type: { $in: ['income', 'expense'] },
        date: { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type',
        },
        amount: { $sum: '$amount' },
      },
    },
  ]);

  const totalsByMonth = new Map(
    totals.map((item) => [
      `${item._id.year}-${item._id.month}-${item._id.type}`,
      item.amount,
    ])
  );
  const monthFormatter = new Intl.DateTimeFormat('es-MX', {
    month: 'short',
    timeZone: 'UTC',
  });

  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(currentYear, currentMonth - 5 + index, 1));
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;
    return {
      yearMonth: `${year}-${String(month).padStart(2, '0')}`,
      label: monthFormatter.format(date).replace('.', ''),
      income: totalsByMonth.get(`${year}-${month}-income`) || 0,
      expenses: totalsByMonth.get(`${year}-${month}-expense`) || 0,
    };
  });
}

async function getExpensesByCategory(userId) {
  const { start, end } = getCurrentMonthRange();
  const categories = await Transaction.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        type: 'expense',
        date: { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: '$category',
        amount: { $sum: '$amount' },
      },
    },
    { $sort: { amount: -1, _id: 1 } },
  ]);

  return categories.map((item) => ({
    category: item._id,
    amount: item.amount,
  }));
}

module.exports = { getSummary, getIncomeExpenses, getExpensesByCategory };