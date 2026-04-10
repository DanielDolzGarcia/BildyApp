export const validate = (spec) => (req, res, next) => {
  for (const key of ['body', 'params', 'query']) {
    if (!spec[key]) continue;
    const { value, error } = spec[key].validate(req[key], {
      abortEarly: true,
      stripUnknown: true,
    });
    if (error) {
      return res.status(400).json({ ok: false, msg: error.message });
    }
    if (key === 'query') req.qv = value;
    else req[key] = value;
  }
  next();
};
