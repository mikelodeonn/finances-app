const dashboardServices = require('../services/DashboardServices');

async function getSummary(req, res, next) {
  try {
    const summary = await dashboardServices.getSummary(req.auth.userId);
    return res.status(200).json({ summary });
  } catch (error) {
    return next(error);
  }
}

async function getIncomeExpenses(req, res, next) {
  try {
    const months = await dashboardServices.getIncomeExpenses(req.auth.userId);
    return res.status(200).json({ months });
  } catch (error) {
    return next(error);
  }
}

async function getExpensesByCategory(req, res, next) {
  try {
    const categories = await dashboardServices.getExpensesByCategory(req.auth.userId);
    return res.status(200).json({ categories });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getSummary, getIncomeExpenses, getExpensesByCategory };