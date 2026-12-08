const { Router } = require('express');
const authController = require('../controllers/AuthController');
const authenticate = require('../middlewares/AuthMiddleware');
const validate = require('../middlewares/ValidateMiddleware');
const { registerSchema, loginSchema } = require('../schemas/AuthSchema');

const router = Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.get('/me', authenticate, authController.getCurrentUser);

module.exports = router;