import { readAccess } from '../utils/jwt.helper.js';
import User from '../models/user.model.js';
import { AppError } from '../utils/AppError.js';

export const authMw = async (req, _res, next) => {
  try {
    const h = req.headers.authorization || '';
    if (!h.startsWith('Bearer ')) throw new AppError(401, 'sin token');
    const payload = readAccess(h.slice(7));
    if (payload.kind !== 'a') throw new AppError(401, 'token erroneo');
    const u = await User.findById(payload.sub);
    if (!u || u.removed) throw new AppError(401, 'usuario invalido');
    req.user = u;
    next();
  } catch (e) {
    if (e instanceof AppError) return next(e);
    next(new AppError(401, 'token invalido'));
  }
};
