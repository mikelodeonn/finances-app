const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const httpError = require('../utils/httpError');

function authenticate(req, res, next) {
  const authorization = req.get('authorization');
  const match = authorization && authorization.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return res.status(401).json({ message: 'Se requiere autenticación' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return next(new Error('JWT_SECRET no está configurado'));
  }

  try {
    const payload = jwt.verify(match[1], secret);
    if (
      typeof payload === 'string' ||
      typeof payload.sub !== 'string' ||
      !mongoose.isValidObjectId(payload.sub)
    ) {
      return res.status(401).json({ message: 'Token inválido' });
    }

    req.auth = { userId: payload.sub };
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ message: 'Token inválido o expirado' });
    }
    return next(error);
  }
}

module.exports = authenticate;