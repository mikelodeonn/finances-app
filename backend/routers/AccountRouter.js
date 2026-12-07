const { Router } = require('express');
const accountController = require('../controllers/AccountController');
const authenticate = require('../middlewares/AuthMiddleware');
const validate = require('../middlewares/ValidateMiddleware');
const {
  createAccountSchema,
  updateAccountSchema,
} = require('../schemas/AccountSchema');

const router = Router();

router.use(authenticate);
router.get('/', accountController.getAll);
router.get('/:id', accountController.getById);
router.post('/', validate(createAccountSchema), accountController.create);
router.patch('/:id', validate(updateAccountSchema), accountController.update);
router.delete('/:id', accountController.remove);

module.exports = router;