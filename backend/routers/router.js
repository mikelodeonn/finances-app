const express = require('express');
const accountsRouter = require('./AccountRouter');

function routerApi(app) {
  const router = express.Router();
  app.use('/api/v1', router);

  router.use('/accounts', accountsRouter);
}

module.exports = routerApi;