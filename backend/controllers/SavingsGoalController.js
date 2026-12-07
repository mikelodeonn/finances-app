const savingsGoalServices = require('../services/SavingsGoalServices');

async function create(req, res, next) {
  try {
    const goal = await savingsGoalServices.create(req.auth.userId, req.body);
    return res.status(201).json({ goal });
  } catch (error) {
    return next(error);
  }
}

async function getAll(req, res, next) {
  try {
    const goals = await savingsGoalServices.getAll(req.auth.userId);
    return res.status(200).json({ goals });
  } catch (error) {
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const goal = await savingsGoalServices.getById(req.auth.userId, req.params.id);
    return res.status(200).json({ goal });
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  try {
    const goal = await savingsGoalServices.update(
      req.auth.userId,
      req.params.id,
      req.body
    );
    return res.status(200).json({ goal });
  } catch (error) {
    return next(error);
  }
}

async function remove(req, res, next) {
  try {
    await savingsGoalServices.remove(req.auth.userId, req.params.id);
    return res.status(200).json({ message: 'Meta de ahorro eliminada correctamente' });
  } catch (error) {
    return next(error);
  }
}

module.exports = { create, getAll, getById, update, remove };