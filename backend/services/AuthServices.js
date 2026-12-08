const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const httpError = require('../utils/httpError');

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

module.exports = { register, login, getCurrentUser };