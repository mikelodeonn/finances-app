const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }, // siempre hash, nunca texto plano
    profileImage: { type: String, default: null },
    passwordResetCodeHash: { type: String, select: false },
    passwordResetCodeExpiresAt: { type: Date, select: false },
    passwordResetCodeAttempts: { type: Number, default: 0, select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);