function errorMiddleware(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || error.status;
  let message = error.message || 'Error interno del servidor';
  let details;

  if (error.isJoi) {
    statusCode = 400;
    message = 'Los datos enviados no son válidos';
    details = error.details.map((detail) => ({
      field: detail.path.join('.'),
      message: detail.message,
    }));
  } else if (error.name === 'ValidationError' && error.errors) {
    statusCode = 400;
    message = 'Los datos enviados no son válidos';
    details = Object.values(error.errors).map((detail) => ({
      field: detail.path,
      message: detail.message,
    }));
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = `Valor inválido para ${error.path}`;
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'Ya existe un registro con ese valor';
  } else if (error.name === 'VersionError') {
    statusCode = 409;
    message = 'El registro fue modificado por otra operación';
  }

  if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) {
    statusCode = 500;
  }

  if (statusCode >= 500) {
    console.error(error);
    message = 'Error interno del servidor';
  }

  const response = { message };
  if (details) {
    response.details = details;
  }

  return res.status(statusCode).json(response);
}

module.exports = errorMiddleware;