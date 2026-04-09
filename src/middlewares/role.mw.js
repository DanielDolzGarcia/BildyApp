import { HttpError } from '../helpers/httpError.js';

export const requireRole = (...allowed) => (req, _res, next) => {
  if (!req.user) return next(new HttpError(401, 'sin auth'));
  if (!allowed.includes(req.user.role)) return next(new HttpError(403, 'sin permisos'));
  next();
};
