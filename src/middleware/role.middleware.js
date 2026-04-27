import { AppError } from '../utils/AppError.js';

export const requireRole = (...allowed) => (req, _res, next) => {
  if (!req.user) return next(new AppError(401, 'sin auth'));
  if (!allowed.includes(req.user.role)) return next(new AppError(403, 'sin permisos'));
  next();
};
