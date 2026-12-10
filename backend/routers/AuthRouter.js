const { Router } = require('express');
const authController = require('../controllers/AuthController');
const authenticate = require('../middlewares/AuthMiddleware');
const validate = require('../middlewares/ValidateMiddleware');
const {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} = require('../schemas/AuthSchema');

const router = Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post(
  '/forgot-password',
  validate(forgotPasswordSchema),
  authController.requestPasswordReset
);
router.post(
  '/reset-password',
  validate(resetPasswordSchema),
  authController.resetPassword
);
router.get('/me', authenticate, authController.getCurrentUser);

module.exports = router;