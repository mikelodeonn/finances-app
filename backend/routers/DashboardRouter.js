const { Router } = require('express');
const dashboardController = require('../controllers/DashboardController');
const authenticate = require('../middlewares/AuthMiddleware');

const router = Router();

router.use(authenticate);
router.get('/summary', dashboardController.getSummary);
router.get('/income-expenses', dashboardController.getIncomeExpenses);
router.get('/expenses-by-category', dashboardController.getExpensesByCategory);

module.exports = router;