// Corre uno o varios schemas de zod sobre req.body / req.params / req.query.
// Si falla alguno, corta con 400 y el primer error.
export const validate = (spec) => (req, res, next) => {
  for (const key of ['body', 'params', 'query']) {
    if (!spec[key]) continue;
    const result = spec[key].safeParse(req[key]);
    if (!result.success) {
      const first = result.error.issues[0];
      return res
        .status(400)
        .json({ ok: false, msg: first.message, path: first.path });
    }
    // req.query es inmutable en express 5, lo dejamos en req.qv
    if (key === 'query') req.qv = result.data;
    else req[key] = result.data;
  }
  next();
};
