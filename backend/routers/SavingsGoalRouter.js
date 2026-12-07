const { Router } = require('express');
const savingsGoalController = require('../controllers/SavingsGoalController');
const authenticate = require('../middlewares/AuthMiddleware');
const validate = require('../middlewares/ValidateMiddleware');
const {
  createSavingsGoalSchema,
  updateSavingsGoalSchema,
} = require('../schemas/SavingsGoalSchema');

const router = Router();

router.use(authenticate);
router.get('/', savingsGoalController.getAll);
router.get('/:id', savingsGoalController.getById);
router.post('/', validate(createSavingsGoalSchema), savingsGoalController.create);
router.patch('/:id', validate(updateSavingsGoalSchema), savingsGoalController.update);
router.delete('/:id', savingsGoalController.remove);

module.exports = router;