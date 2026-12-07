const accountServices = require('../services/AccountServices');

async function create(req, res, next) {
  try {
    const account = await accountServices.create(req.auth.userId, req.body);
    return res.status(201).json({ account });
  } catch (error) {
    return next(error);
  }
}

async function getAll(req, res, next) {
  try {
    const accounts = await accountServices.getAll(req.auth.userId);
    return res.status(200).json({ accounts });
  } catch (error) {
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const account = await accountServices.getById(req.auth.userId, req.params.id);
    return res.status(200).json({ account });
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  try {
    const account = await accountServices.update(
      req.auth.userId,
      req.params.id,
      req.body
    );
    return res.status(200).json({ account });
  } catch (error) {
    return next(error);
  }
}

async function remove(req, res, next) {
  try {
    await accountServices.remove(req.auth.userId, req.params.id);
    return res.status(200).json({ message: 'Cuenta eliminada correctamente' });
  } catch (error) {
    return next(error);
  }
}

module.exports = { create, getAll, getById, update, remove };