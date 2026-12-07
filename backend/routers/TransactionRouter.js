const { Router } = require('express');
const transactionController = require('../controllers/TransactionController');
const authenticate = require('../middlewares/AuthMiddleware');
const validate = require('../middlewares/ValidateMiddleware');
const {
  createTransactionSchema,
  updateTransactionSchema,
  listTransactionsSchema,
} = require('../schemas/TransactionSchema');

const router = Router();

router.use(authenticate);
router.get('/', validate(listTransactionsSchema, 'query'), transactionController.getAll);
router.get('/:id', transactionController.getById);
router.post('/', validate(createTransactionSchema), transactionController.create);
router.patch('/:id', validate(updateTransactionSchema), transactionController.update);
router.delete('/:id', transactionController.remove);

module.exports = router;