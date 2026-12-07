const transactionServices = require('../services/TransactionServices');

async function create(req, res, next) {
  try {
    const transaction = await transactionServices.create(req.auth.userId, req.body);
    return res.status(201).json({ transaction });
  } catch (error) {
    return next(error);
  }
}

async function getAll(req, res, next) {
  try {
    const result = await transactionServices.getAll(req.auth.userId, req.validatedQuery);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const transaction = await transactionServices.getById(
      req.auth.userId,
      req.params.id
    );
    return res.status(200).json({ transaction });
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  try {
    const transaction = await transactionServices.update(
      req.auth.userId,
      req.params.id,
      req.body
    );
    return res.status(200).json({ transaction });
  } catch (error) {
    return next(error);
  }
}

async function remove(req, res, next) {
  try {
    await transactionServices.remove(req.auth.userId, req.params.id);
    return res.status(200).json({ message: 'Movimiento eliminado correctamente' });
  } catch (error) {
    return next(error);
  }
}

module.exports = { create, getAll, getById, update, remove };