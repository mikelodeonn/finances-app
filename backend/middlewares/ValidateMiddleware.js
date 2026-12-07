function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      convert: true,
    });

    if (error) {
      return next(error);
    }

    req.body = value;
    return next();
  };
}

module.exports = validate;