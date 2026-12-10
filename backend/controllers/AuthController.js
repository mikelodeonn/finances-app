const authServices = require('../services/AuthServices');

async function register(req, res, next) {
  try {
    const result = await authServices.register(req.body);
    return res.status(201).json({
      message: 'Registro exitoso',
      ...result,
    });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const result = await authServices.login(req.body);
    return res.status(200).json({
      message: 'Inicio de sesión exitoso',
      ...result,
    });
  } catch (error) {
    return next(error);
  }
}

async function requestPasswordReset(req, res, next) {
  try {
    await authServices.requestPasswordReset(req.body.email);
    return res.status(200).json({
      message: 'Si el correo está registrado, recibirás un código de verificación.',
    });
  } catch (error) {
    return next(error);
  }
}

async function resetPassword(req, res, next) {
  try {
    await authServices.resetPassword(req.body);
    return res.status(200).json({
      message: 'Contraseña actualizada correctamente',
    });
  } catch (error) {
    return next(error);
  }
}

async function getCurrentUser(req, res, next) {
  try {
    const user = await authServices.getCurrentUser(req.auth.userId);
    return res.status(200).json({ user });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  requestPasswordReset,
  resetPassword,
  getCurrentUser,
};