const express = require('express');
const authRouter = require('./AuthRouter');
const accountsRouter = require('./AccountRouter');
const savingsGoalRouter = require('./SavingsGoalRouter');
const transactionsRouter = require('./TransactionRouter');
const dashboardRouter = require('./DashboardRouter');

function routerApi(app) {
  const router = express.Router();
  app.use('/api/v1', router);

  router.use('/auth', authRouter);
  router.use('/accounts', accountsRouter);
  router.use('/savingsGoals', savingsGoalRouter);
  router.use('/transactions', transactionsRouter);
  router.use('/dashboard', dashboardRouter);
}

module.exports = routerApi;