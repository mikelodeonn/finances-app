function validate(schema, source = 'body') {
  return (req, res, next) => {
    const input = source === 'query' ? req.query : req.body;
    const { error, value } = schema.validate(input, {
      abortEarly: false,
      convert: true,
    });

    if (error) {
      return next(error);
    }

    if (source === 'query') {
      req.validatedQuery = value;
    } else {
      req.body = value;
    }
    return next();
  };
}

module.exports = validate;