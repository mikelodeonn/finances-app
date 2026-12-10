const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const httpError = require('../utils/httpError');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET debe configurarse con al menos 32 caracteres');
  }
  return secret;
}

function createToken(userId) {
  return jwt.sign({ sub: userId.toString() }, getJwtSecret(), {
    expiresIn: '1d',
  });
}

function toPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    profileImage: user.profileImage,
  };
}

async function register({ name, email, password }) {
  getJwtSecret();
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail })
    .select('_id')
    .lean();

  if (existingUser) {
    throw httpError(409, 'Ese correo ya está registrado');
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  let user;

  try {
    user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw httpError(409, 'Ese correo ya está registrado');
    }
    throw error;
  }

  return { user: toPublicUser(user), token: createToken(user._id) };
}

async function login({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  const passwordMatches = user
    ? await bcrypt.compare(password, user.password)
    : false;

  if (!user || !passwordMatches) {
    throw httpError(401, 'Correo o contraseña incorrectos');
  }

  return { user: toPublicUser(user), token: createToken(user._id) };
}

async function getCurrentUser(userId) {
  const user = await User.findById(userId)
    .select('_id name email profileImage')
    .lean();

  if (!user) {
    throw httpError(404, 'Usuario no encontrado');
  }

  return toPublicUser(user);
}

function hashResetCode(code) {
  return crypto
    .createHmac('sha256', getJwtSecret())
    .update(code)
    .digest('hex');
}

async function requestPasswordReset(email) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  //no revela si el correo esta registrado 
  if (!user) return;

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const smtpUser = process.env.SMTP_USER;
  const smtpPassword = process.env.SMTP_PASSWORD || process.env.SMTP_PASS;

  if (!host || !smtpUser || !smtpPassword) {
    throw httpError(500, 'Configuración de correo no disponible');
  }

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw httpError(500, 'Puerto de correo no válido');
  }

  const code = crypto.randomInt(100000, 1000000).toString();
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: smtpUser,
      pass: smtpPassword
    }
  });

  user.passwordResetCodeHash = hashResetCode(code);
  user.passwordResetCodeExpiresAt = new Date(Date.now() + 10 * 60 * 1000)
  user.passwordResetCodeAttempts = 0
  await user.save();

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || smtpUser,
      to: user.email,
      subject: 'Código para cambiar tu contraseña',
      text: `Tu código es ${code}. Vence en 10 minutos. Si no solicitaste este cambio, ignora este correo.`,
    })
  } catch (error) {
    user.passwordResetCodeHash = undefined
    user.passwordResetCodeExpiresAt = undefined
    user.passwordResetCodeAttempts = 0
    await user.save()
    throw error
  }
}

async function resetPassword({ email, code, password }) {
  const normalizedEmail = email.trim().toLowerCase()
  const user = await User.findOne({ email: normalizedEmail }).select(
    '+passwordResetCodeHash +passwordResetCodeExpiresAt +passwordResetCodeAttempts',
  )

  const invalidCodeError = () =>
    httpError(400, 'El código no es válido o ya venció')

  if (
    !user ||
    !user.passwordResetCodeHash ||
    !user.passwordResetCodeExpiresAt ||
    user.passwordResetCodeExpiresAt <= new Date() ||
    user.passwordResetCodeAttempts >= 5
  ) {
    throw invalidCodeError()
  }

  const submittedHash = Buffer.from(hashResetCode(code), 'hex')
  const storedHash = Buffer.from(user.passwordResetCodeHash, 'hex')

  if (!crypto.timingSafeEqual(submittedHash, storedHash)) {
    user.passwordResetCodeAttempts += 1
    await user.save()
    throw invalidCodeError()
  }

  user.password = await bcrypt.hash(password, 12)
  user.passwordResetCodeHash = undefined
  user.passwordResetCodeExpiresAt = undefined
  user.passwordResetCodeAttempts = 0
  await user.save()
}

module.exports = { register, login, getCurrentUser, requestPasswordReset, resetPassword };