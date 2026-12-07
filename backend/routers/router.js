const express = require('express');
const accountsRouter = require('./AccountRouter');
const savingsGoalRouter = require('./SavingsGoalRouter');

function routerApi(app) {
  const router = express.Router();
  app.use('/api/v1', router);

  router.use('/accounts', accountsRouter);
  router.use('/savingsGoals', savingsGoalRouter);
}

module.exports = routerApi;